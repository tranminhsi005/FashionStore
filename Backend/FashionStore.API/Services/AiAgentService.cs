using System.Globalization;
using System.Net;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using FashionStore.API.Configurations;
using FashionStore.API.Data;
using FashionStore.API.DTOs.AiAgent;
using FashionStore.API.DTOs.Products;
using FashionStore.API.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Options;

namespace FashionStore.API.Services
{
    public class AiAgentService : IAiAgentService
    {
        private static readonly TimeSpan VnOffset = TimeSpan.FromHours(7);

        private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
        {
            PropertyNameCaseInsensitive = true,
        };

        private static readonly Regex StorefrontAllowedRouteRegex = new(
            @"^(/|/san-pham(/[a-zA-Z0-9\-_]+)?|/gio-hang|/dia-chi|/thanh-toan|/don-hang(/[0-9a-fA-F\-]{36})?|/tai-khoan|/dang-nhap|/dang-ky|/quen-mat-khau)$",
            RegexOptions.Compiled);

        private static readonly Regex AdminAllowedRouteRegex = new(
            @"^/admin-preview(/san-pham(/them|/[0-9a-fA-F\-]{36}(/chinh-sua)?)?|/danh-muc|/thuong-hieu|/kich-co|/mau-sac|/ton-kho(/[0-9a-fA-F\-]{36})?|/don-hang(/[0-9a-fA-F\-]{36})?|/van-chuyen)?$",
            RegexOptions.Compiled);

        private readonly HttpClient _httpClient;
        private readonly AiAgentOptions _options;
        private readonly IMemoryCache _memoryCache;
        private readonly IAiStorefrontCacheService _storefrontCache;
        private readonly AppDbContext _context;
        private readonly ISanPhamService _sanPhamService;
        private readonly IDanhMucService _danhMucService;
        private readonly IThuongHieuService _thuongHieuService;
        private readonly IKichCoService _kichCoService;
        private readonly IMauSacService _mauSacService;
        private readonly IGioHangService _gioHangService;
        private readonly IDiaChiService _diaChiService;
        private readonly IDonHangService _donHangService;
        private readonly IQuanTriDonHangService _quanTriDonHangService;
        private readonly ITonKhoService _tonKhoService;
        private readonly IBaoCaoAdminService _baoCaoAdminService;
        private readonly ILogger<AiAgentService> _logger;

        public AiAgentService(
            HttpClient httpClient,
            IOptions<AiAgentOptions> options,
            IMemoryCache memoryCache,
            IAiStorefrontCacheService storefrontCache,
            AppDbContext context,
            ISanPhamService sanPhamService,
            IDanhMucService danhMucService,
            IThuongHieuService thuongHieuService,
            IKichCoService kichCoService,
            IMauSacService mauSacService,
            IGioHangService gioHangService,
            IDiaChiService diaChiService,
            IDonHangService donHangService,
            IQuanTriDonHangService quanTriDonHangService,
            ITonKhoService tonKhoService,
            IBaoCaoAdminService baoCaoAdminService,
            ILogger<AiAgentService> logger)
        {
            _httpClient = httpClient;
            _options = options.Value;
            _memoryCache = memoryCache;
            _storefrontCache = storefrontCache;
            _context = context;
            _sanPhamService = sanPhamService;
            _danhMucService = danhMucService;
            _thuongHieuService = thuongHieuService;
            _kichCoService = kichCoService;
            _mauSacService = mauSacService;
            _gioHangService = gioHangService;
            _diaChiService = diaChiService;
            _donHangService = donHangService;
            _quanTriDonHangService = quanTriDonHangService;
            _tonKhoService = tonKhoService;
            _baoCaoAdminService = baoCaoAdminService;
            _logger = logger;
        }

        public async Task<AiChatResponseDto> ChatStorefrontAsync(
            AiChatRequestDto request,
            Guid? khachHangId,
            CancellationToken cancellationToken)
        {
            string? popularDigest = null;
            bool usedCachedSnapshot = false;
            try
            {
                AiStorefrontPopularSnapshotDto snapshot =
                    await _storefrontCache.LaySnapshotCongKhaiAsync(cancellationToken);
                popularDigest = BuildCompactPopularDigest(snapshot);
                usedCachedSnapshot = !string.IsNullOrWhiteSpace(popularDigest);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Khong the nap nhanh snapshot cache storefront cho prompt.");
            }

            DateTimeOffset nowVn = DateTimeOffset.UtcNow.ToOffset(VnOffset);
            string systemPrompt = AiSystemPrompts.BuildStorefrontSystemPrompt(
                khachHangId.HasValue,
                request.CurrentRoute,
                nowVn,
                popularDigest);

            return await RunGeminiAgentLoopAsync(
                isAdmin: false,
                systemPrompt: systemPrompt,
                tools: AiToolDefinitions.GetStorefrontTools(),
                request: request,
                userId: khachHangId,
                initialUsedCachedPopularData: usedCachedSnapshot,
                cancellationToken: cancellationToken);
        }

        public Task<AiChatResponseDto> ChatAdminAsync(
            AiChatRequestDto request,
            Guid adminId,
            CancellationToken cancellationToken)
        {
            DateTimeOffset nowVn = DateTimeOffset.UtcNow.ToOffset(VnOffset);
            string systemPrompt = AiSystemPrompts.BuildAdminSystemPrompt(
                request.CurrentRoute,
                nowVn);

            return RunGeminiAgentLoopAsync(
                isAdmin: true,
                systemPrompt: systemPrompt,
                tools: AiToolDefinitions.GetAdminTools(),
                request: request,
                userId: adminId,
                initialUsedCachedPopularData: false,
                cancellationToken: cancellationToken);
        }

        private async Task<AiChatResponseDto> RunGeminiAgentLoopAsync(
            bool isAdmin,
            string systemPrompt,
            object[] tools,
            AiChatRequestDto request,
            Guid? userId,
            bool initialUsedCachedPopularData,
            CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(_options.ApiKey))
            {
                throw new AiAgentServiceException(
                    503,
                    "Trợ lý AI FS chưa được cấu hình khóa API Gemini (AiAgent:ApiKey).");
            }

            string userMessage = (request.Message ?? string.Empty).Trim();
            int maxLen = Math.Clamp(_options.MaxMessageLength, 100, 4000);
            if (string.IsNullOrWhiteSpace(userMessage))
            {
                throw new AiAgentServiceException(400, "Vui lòng nhập nội dung tin nhắn.");
            }
            if (userMessage.Length > maxLen)
            {
                userMessage = userMessage[..maxLen];
            }

            var contents = BuildInitialContents(request.History, userMessage);
            var actions = new List<AiUiActionDto>();
            var state = new AgentExecutionState
            {
                UsedCachedPopularData = initialUsedCachedPopularData,
            };

            int maxRounds = Math.Clamp(_options.MaxToolRounds, 1, 8);
            string finalReply = string.Empty;

            for (int round = 0; round < maxRounds; round++)
            {
                using JsonDocument responseDoc = await CallGeminiAsync(
                    systemPrompt,
                    contents,
                    tools,
                    cancellationToken);

                if (!responseDoc.RootElement.TryGetProperty("candidates", out JsonElement candidates) ||
                    candidates.GetArrayLength() == 0)
                {
                    finalReply = "Xin lỗi, mình chưa thể tạo câu trả lời lúc này. Bạn thử hỏi lại cụ thể hơn nhé.";
                    break;
                }

                JsonElement firstCandidate = candidates[0];
                if (!firstCandidate.TryGetProperty("content", out JsonElement modelContent))
                {
                    finalReply = "Xin lỗi, mình không nhận được phản hồi hợp lệ từ mô hình AI.";
                    break;
                }

                // Giu nguyen object content cua model (bao gom thoughtSignature neu co)
                JsonElement clonedModelContent = modelContent.Clone();
                contents.Add(clonedModelContent);

                var functionCalls = new List<(string Name, JsonElement Args)>();
                var textParts = new List<string>();

                if (modelContent.TryGetProperty("parts", out JsonElement parts))
                {
                    foreach (JsonElement part in parts.EnumerateArray())
                    {
                        if (part.TryGetProperty("functionCall", out JsonElement fnCall))
                        {
                            string fnName = fnCall.TryGetProperty("name", out JsonElement nameEl)
                                ? nameEl.GetString() ?? string.Empty
                                : string.Empty;
                            JsonElement fnArgs = fnCall.TryGetProperty("args", out JsonElement argsEl)
                                ? argsEl.Clone()
                                : default;
                            if (!string.IsNullOrWhiteSpace(fnName))
                            {
                                functionCalls.Add((fnName, fnArgs));
                            }
                        }
                        else if (part.TryGetProperty("text", out JsonElement textEl))
                        {
                            string? txt = textEl.GetString();
                            if (!string.IsNullOrWhiteSpace(txt))
                            {
                                textParts.Add(txt.Trim());
                            }
                        }
                    }
                }

                if (functionCalls.Count == 0)
                {
                    finalReply = string.Join("\n\n", textParts).Trim();
                    break;
                }

                int actionsBefore = actions.Count;
                var functionResponseParts = new List<object>();
                foreach (var (fnName, fnArgs) in functionCalls)
                {
                    object toolResult = isAdmin
                        ? await ExecuteAdminToolAsync(fnName, fnArgs, actions, cancellationToken)
                        : await ExecuteStorefrontToolAsync(fnName, fnArgs, userId, actions, state, cancellationToken);

                    functionResponseParts.Add(new
                    {
                        functionResponse = new
                        {
                            name = fnName,
                            response = new
                            {
                                result = toolResult,
                            }
                        }
                    });
                }

                // Tiet kiem 1 vong Gemini HTTP neu luot nay chi gom UI action thuan da thanh cong va model da kem cau tra loi
                bool allPureUiActions = functionCalls.All(c => IsPureUiActionTool(c.Name));
                if (allPureUiActions &&
                    actions.Count >= actionsBefore + functionCalls.Count &&
                    textParts.Count > 0)
                {
                    finalReply = string.Join("\n\n", textParts).Trim();
                    break;
                }

                contents.Add(new
                {
                    role = "user",
                    parts = functionResponseParts,
                });

                if (round == maxRounds - 1 && textParts.Count > 0)
                {
                    finalReply = string.Join("\n\n", textParts).Trim();
                }
            }

            if (string.IsNullOrWhiteSpace(finalReply))
            {
                finalReply = actions.Count > 0
                    ? "Mình đã điều hướng và chuẩn bị thông tin theo yêu cầu của bạn rồi nhé."
                    : "Xin lỗi, mình chưa xử lý trọn vẹn yêu cầu này. Bạn vui lòng nói rõ hơn giúp mình nhé.";
            }

            return new AiChatResponseDto
            {
                Reply = finalReply,
                Actions = actions,
                Timestamp = DateTimeOffset.UtcNow,
                UsedCachedPopularData = state.UsedCachedPopularData,
            };
        }

        private List<object> BuildInitialContents(
            List<AiChatHistoryItemDto>? history,
            string currentMessage)
        {
            var mergedTurns = new List<(string Role, List<string> Texts)>();
            int maxHistory = Math.Clamp(_options.MaxHistoryMessages, 0, 10);

            if (history != null && maxHistory > 0)
            {
                var recent = history
                    .Where(h => h != null && !string.IsNullOrWhiteSpace(h.Content))
                    .TakeLast(maxHistory);

                foreach (var item in recent)
                {
                    string role = string.Equals(item.Role, "assistant", StringComparison.OrdinalIgnoreCase) ||
                                  string.Equals(item.Role, "model", StringComparison.OrdinalIgnoreCase)
                        ? "model"
                        : "user";

                    // Gemini yeu cau hoi thoai bat dau bang luot user
                    if (mergedTurns.Count == 0 && role == "model")
                    {
                        continue;
                    }

                    string text = item.Content.Trim();
                    if (text.Length > 600)
                    {
                        text = text[..600];
                    }

                    if (mergedTurns.Count > 0 && mergedTurns[^1].Role == role)
                    {
                        mergedTurns[^1].Texts.Add(text);
                    }
                    else
                    {
                        mergedTurns.Add((role, new List<string> { text }));
                    }
                }
            }

            if (mergedTurns.Count > 0 && mergedTurns[^1].Role == "user")
            {
                mergedTurns[^1].Texts.Add(currentMessage);
            }
            else
            {
                mergedTurns.Add(("user", new List<string> { currentMessage }));
            }

            return mergedTurns
                .Select(turn => (object)new
                {
                    role = turn.Role,
                    parts = new[] { new { text = string.Join("\n", turn.Texts) } },
                })
                .ToList();
        }

        private async Task<JsonDocument> CallGeminiAsync(
            string systemPrompt,
            List<object> contents,
            object[] tools,
            CancellationToken cancellationToken)
        {
            string baseUrl = (_options.BaseUrl ?? "https://generativelanguage.googleapis.com/v1beta").TrimEnd('/');
            string configuredModel = NormalizeModelName(_options.Model);
            string apiKey = _options.ApiKey.Trim().Trim('"', '\'');
            string resolvedCacheKey = $"ai_agent_resolved_model_v1:{configuredModel}";

            string? cachedResolved = _memoryCache.TryGetValue(resolvedCacheKey, out string? resolved) &&
                                     !string.IsNullOrWhiteSpace(resolved)
                ? resolved
                : null;

            string primaryModel = !string.IsNullOrWhiteSpace(cachedResolved)
                ? cachedResolved
                : configuredModel;

            var triedModels = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            var triedFamilies = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            (bool TimedOut, HttpStatusCode StatusCode, string Body, string Model)? lastFailure = null;

            string primaryFamily = GetModelFamilyKey(primaryModel);
            if (!IsModelOrFamilyInCooldown(primaryModel, primaryFamily))
            {
                triedModels.Add(primaryModel);
                triedFamilies.Add(primaryFamily);

                string primaryJson = BuildGenerateContentPayloadJson(systemPrompt, contents, tools, primaryModel);
                var firstAttempt = await SendGenerateContentAsync(
                    baseUrl,
                    primaryModel,
                    apiKey,
                    primaryJson,
                    cancellationToken);

                if (firstAttempt.Document == null && ShouldRetryWithoutThinkingConfig(firstAttempt.StatusCode, firstAttempt.Body))
                {
                    MarkNoThinkingConfig(primaryModel);
                    string plainJson = BuildGenerateContentPayloadJson(systemPrompt, contents, tools, primaryModel);
                    firstAttempt = await SendGenerateContentAsync(
                        baseUrl,
                        primaryModel,
                        apiKey,
                        plainJson,
                        cancellationToken);
                }

                if (firstAttempt.Document != null)
                {
                    return firstAttempt.Document;
                }

                if (!IsFailoverStatus(firstAttempt.TimedOut, firstAttempt.StatusCode))
                {
                    throw MapGeminiHttpError(firstAttempt.StatusCode, firstAttempt.Body, primaryModel);
                }

                MarkModelCooldown(primaryModel, primaryFamily, firstAttempt.StatusCode);
                _memoryCache.Remove(resolvedCacheKey);
                lastFailure = (firstAttempt.TimedOut, firstAttempt.StatusCode, firstAttempt.Body, primaryModel);

                _logger.LogWarning(
                    "Gemini model '{Model}' (family '{Family}') gap su co (timeout={TimedOut}, status={StatusCode}). Dang chuyen sang ho model du phong...",
                    primaryModel,
                    primaryFamily,
                    firstAttempt.TimedOut,
                    (int)firstAttempt.StatusCode);
            }

            List<string> candidates = await DiscoverAvailableChatModelsAsync(baseUrl, apiKey, cancellationToken);

            // Chon toi da 1 dai dien cho moi ho model khac nhau, thu toi da 3 ho du phong
            var fallbackCandidates = new List<string>();
            foreach (string candidate in candidates)
            {
                if (triedModels.Contains(candidate)) continue;
                string family = GetModelFamilyKey(candidate);
                if (triedFamilies.Contains(family) || IsModelOrFamilyInCooldown(candidate, family)) continue;

                triedFamilies.Add(family);
                fallbackCandidates.Add(candidate);
                if (fallbackCandidates.Count >= 3) break;
            }

            foreach (string candidate in fallbackCandidates)
            {
                triedModels.Add(candidate);
                string candidateFamily = GetModelFamilyKey(candidate);
                string candidateJson = BuildGenerateContentPayloadJson(systemPrompt, contents, tools, candidate);

                var retryResult = await SendGenerateContentAsync(
                    baseUrl,
                    candidate,
                    apiKey,
                    candidateJson,
                    cancellationToken);

                if (retryResult.Document == null && ShouldRetryWithoutThinkingConfig(retryResult.StatusCode, retryResult.Body))
                {
                    MarkNoThinkingConfig(candidate);
                    string plainCandidateJson = BuildGenerateContentPayloadJson(systemPrompt, contents, tools, candidate);
                    retryResult = await SendGenerateContentAsync(
                        baseUrl,
                        candidate,
                        apiKey,
                        plainCandidateJson,
                        cancellationToken);
                }

                if (retryResult.Document != null)
                {
                    _memoryCache.Set(resolvedCacheKey, candidate, TimeSpan.FromMinutes(30));
                    _logger.LogInformation(
                        "Gemini AI tu dong chuyen sang model kha dung: {Model}",
                        candidate);
                    return retryResult.Document;
                }

                if (!IsFailoverStatus(retryResult.TimedOut, retryResult.StatusCode))
                {
                    throw MapGeminiHttpError(retryResult.StatusCode, retryResult.Body, candidate);
                }

                MarkModelCooldown(candidate, candidateFamily, retryResult.StatusCode);
                lastFailure = (retryResult.TimedOut, retryResult.StatusCode, retryResult.Body, candidate);
            }

            if (lastFailure.HasValue)
            {
                if (lastFailure.Value.TimedOut)
                {
                    throw new AiAgentServiceException(504, "Trợ lý AI FS phản hồi quá lâu. Vui lòng thử lại sau vài giây.");
                }

                throw MapGeminiHttpError(
                    lastFailure.Value.StatusCode,
                    lastFailure.Value.Body,
                    lastFailure.Value.Model);
            }

            throw new AiAgentServiceException(
                503,
                $"Không tìm thấy mô hình AI khả dụng (đã kiểm tra: {string.Join(", ", triedModels)}).");
        }

        private string BuildGenerateContentPayloadJson(
            string systemPrompt,
            List<object> contents,
            object[] tools,
            string model)
        {
            object? thinkingConfig = BuildThinkingConfig(model);
            object generationConfig = thinkingConfig != null
                ? new
                {
                    temperature = 0.2,
                    maxOutputTokens = 1024,
                    thinkingConfig,
                }
                : new
                {
                    temperature = 0.2,
                    maxOutputTokens = 1024,
                };

            var payload = new
            {
                systemInstruction = new
                {
                    parts = new[] { new { text = systemPrompt } },
                },
                contents,
                tools = new[]
                {
                    new { functionDeclarations = tools },
                },
                generationConfig,
            };

            return JsonSerializer.Serialize(payload, JsonOptions);
        }

        private object? BuildThinkingConfig(string model)
        {
            string normalized = NormalizeModelName(model).ToLowerInvariant();
            if (_memoryCache.TryGetValue($"ai_agent_no_thinking_cfg:{normalized}", out _))
            {
                return null;
            }

            if ((normalized.Contains("gemini-3", StringComparison.Ordinal) ||
                 normalized.Contains("3.5-flash", StringComparison.Ordinal)) &&
                normalized.Contains("flash", StringComparison.Ordinal))
            {
                return new { thinkingLevel = "minimal" };
            }

            if (normalized.Contains("2.5-flash", StringComparison.Ordinal))
            {
                return new { thinkingBudget = 0 };
            }

            return null;
        }

        private void MarkNoThinkingConfig(string model)
        {
            string normalized = NormalizeModelName(model).ToLowerInvariant();
            _memoryCache.Set($"ai_agent_no_thinking_cfg:{normalized}", true, TimeSpan.FromHours(6));
        }

        private static bool ShouldRetryWithoutThinkingConfig(HttpStatusCode statusCode, string body)
        {
            if (statusCode != HttpStatusCode.BadRequest || string.IsNullOrWhiteSpace(body))
            {
                return false;
            }

            return body.Contains("thinkingConfig", StringComparison.OrdinalIgnoreCase) ||
                   body.Contains("thinkingLevel", StringComparison.OrdinalIgnoreCase) ||
                   body.Contains("thinkingBudget", StringComparison.OrdinalIgnoreCase);
        }

        private static bool IsPureUiActionTool(string toolName)
        {
            return toolName is "dieu_huong_khach_hang" or
                "dien_ban_nhap_khach_hang" or
                "admin_dieu_huong_trang" or
                "admin_dien_ban_nhap";
        }

        private static string BuildCompactPopularDigest(AiStorefrontPopularSnapshotDto snapshot)
        {
            var sb = new StringBuilder();
            if (snapshot.DanhMucs.Count > 0)
            {
                sb.Append("Danh mục: ")
                  .Append(string.Join(", ", snapshot.DanhMucs.Take(12).Select(x => $"{x.Ten} [{x.Id}]")))
                  .AppendLine();
            }

            if (snapshot.ThuongHieus.Count > 0)
            {
                sb.Append("Thương hiệu: ")
                  .Append(string.Join(", ", snapshot.ThuongHieus.Take(12).Select(x => $"{x.Ten} [{x.Id}]")))
                  .AppendLine();
            }

            if (snapshot.MauSacs.Count > 0)
            {
                sb.Append("Màu: ")
                  .Append(string.Join(", ", snapshot.MauSacs.Take(15).Select(x => x.Ten)))
                  .AppendLine();
            }

            if (snapshot.KichCos.Count > 0)
            {
                sb.Append("Size: ")
                  .Append(string.Join(", ", snapshot.KichCos.Take(12).Select(x => x.Ten)))
                  .AppendLine();
            }

            AppendProductDigestGroup(sb, "Bán chạy", snapshot.BanChayNhat.Take(5));
            AppendProductDigestGroup(sb, "Nổi bật/Hot", snapshot.NoiBatHot.Take(5));
            AppendProductDigestGroup(sb, "Mới về", snapshot.MoiNhat.Take(5));
            return sb.ToString().Trim();
        }

        private static void AppendProductDigestGroup(
            StringBuilder sb,
            string title,
            IEnumerable<AiPublicProductSummaryDto> items)
        {
            var list = items.ToList();
            if (list.Count == 0) return;

            sb.Append(title).Append(": ");
            sb.Append(string.Join(" ; ", list.Select(p =>
            {
                string gia = p.GiaThapNhat == p.GiaCaoNhat
                    ? $"{p.GiaThapNhat:N0}đ"
                    : $"{p.GiaThapNhat:N0}-{p.GiaCaoNhat:N0}đ";
                string tag3D = p.CoMoHinh3D ? "3D" : "2D";
                string stock = p.ConHang ? "Còn" : "Hết";
                return $"{p.Ten} (slug:{p.Slug}, {gia}, {tag3D}, {stock})";
            })));
            sb.AppendLine();
        }

        private static string GetModelFamilyKey(string model)
        {
            string s = NormalizeModelName(model).ToLowerInvariant();
            s = Regex.Replace(s, @"-(latest|\d{3}|preview.*|exp.*)$", string.Empty);
            return s;
        }

        private bool IsModelOrFamilyInCooldown(string model, string family)
        {
            return _memoryCache.TryGetValue($"ai_agent_model_cooldown:{model.ToLowerInvariant()}", out _) ||
                   _memoryCache.TryGetValue($"ai_agent_family_cooldown:{family}", out _);
        }

        private void MarkModelCooldown(string model, string family, HttpStatusCode statusCode)
        {
            TimeSpan modelDuration = statusCode == HttpStatusCode.NotFound
                ? TimeSpan.FromMinutes(30)
                : TimeSpan.FromSeconds(90);

            _memoryCache.Set($"ai_agent_model_cooldown:{model.ToLowerInvariant()}", true, modelDuration);

            if (statusCode != HttpStatusCode.NotFound)
            {
                _memoryCache.Set($"ai_agent_family_cooldown:{family}", true, TimeSpan.FromSeconds(90));
            }
        }

        private static bool IsFailoverStatus(bool timedOut, HttpStatusCode statusCode)
        {
            return timedOut ||
                   statusCode == HttpStatusCode.NotFound ||
                   statusCode == HttpStatusCode.ServiceUnavailable ||
                   statusCode == HttpStatusCode.InternalServerError ||
                   statusCode == HttpStatusCode.BadGateway ||
                   statusCode == HttpStatusCode.TooManyRequests;
        }

        private async Task<(JsonDocument? Document, HttpStatusCode StatusCode, string Body, bool TimedOut)> SendGenerateContentAsync(
            string baseUrl,
            string model,
            string apiKey,
            string json,
            CancellationToken cancellationToken)
        {
            string endpoint = $"{baseUrl}/models/{Uri.EscapeDataString(model)}:generateContent";
            using var httpRequest = new HttpRequestMessage(HttpMethod.Post, endpoint)
            {
                Content = new StringContent(json, Encoding.UTF8, "application/json"),
            };
            httpRequest.Headers.Add("x-goog-api-key", apiKey);

            int perAttemptSeconds = Math.Clamp(_options.TimeoutSeconds > 0 ? Math.Min(_options.TimeoutSeconds, 12) : 12, 10, 14);
            using var timeoutCts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
            timeoutCts.CancelAfter(TimeSpan.FromSeconds(perAttemptSeconds));

            HttpResponseMessage response;
            try
            {
                response = await _httpClient.SendAsync(httpRequest, timeoutCts.Token);
            }
            catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
            {
                _logger.LogWarning("Gemini API ({Model}) vuot qua {Seconds}s timeout.", model, perAttemptSeconds);
                return (null, HttpStatusCode.GatewayTimeout, string.Empty, true);
            }
            catch (HttpRequestException ex)
            {
                _logger.LogWarning(ex, "Khong the ket noi toi Gemini API ({Model}).", model);
                return (null, HttpStatusCode.BadGateway, ex.Message, false);
            }

            using (response)
            {
                string responseBody = await response.Content.ReadAsStringAsync(cancellationToken);

                if (!response.IsSuccessStatusCode)
                {
                    _logger.LogWarning(
                        "Gemini API ({Model}) tra ve ma loi {StatusCode}: {Body}",
                        model,
                        (int)response.StatusCode,
                        TruncateForLog(responseBody));

                    return (null, response.StatusCode, responseBody, false);
                }

                try
                {
                    return (JsonDocument.Parse(responseBody), response.StatusCode, string.Empty, false);
                }
                catch (JsonException ex)
                {
                    _logger.LogError(ex, "Khong parse duoc JSON phan hoi tu Gemini.");
                    throw new AiAgentServiceException(502, "Phản hồi từ dịch vụ AI không hợp lệ.");
                }
            }
        }

        private AiAgentServiceException MapGeminiHttpError(
            HttpStatusCode statusCode,
            string responseBody,
            string model)
        {
            if (statusCode == HttpStatusCode.TooManyRequests)
            {
                return new AiAgentServiceException(429, "Trợ lý AI đang hết hạn mức hoặc nhận quá nhiều yêu cầu, bạn đợi vài giây rồi thử lại nhé.");
            }

            if (statusCode is HttpStatusCode.Unauthorized or HttpStatusCode.Forbidden)
            {
                return new AiAgentServiceException(503, "Khóa API Gemini chưa được cấp quyền hoặc bị hạn chế.");
            }

            if (statusCode == HttpStatusCode.BadRequest)
            {
                if (responseBody.Contains("API_KEY_INVALID", StringComparison.OrdinalIgnoreCase) ||
                    responseBody.Contains("API key not valid", StringComparison.OrdinalIgnoreCase))
                {
                    return new AiAgentServiceException(503, "Khóa API Gemini (AiAgent:ApiKey) không hợp lệ. Vui lòng kiểm tra lại cấu hình.");
                }

                return new AiAgentServiceException(502, "Yêu cầu gửi tới dịch vụ AI không hợp lệ (Gemini 400). Vui lòng kiểm tra log máy chủ.");
            }

            if (statusCode == HttpStatusCode.NotFound)
            {
                return new AiAgentServiceException(503, $"Mô hình AI cấu hình ({model}) không tồn tại hoặc không được hỗ trợ.");
            }

            if (statusCode == HttpStatusCode.ServiceUnavailable)
            {
                return new AiAgentServiceException(503, "Máy chủ Gemini AI đang quá tải tạm thời, bạn thử gửi lại sau vài giây nhé.");
            }

            return new AiAgentServiceException(502, "Dịch vụ AI tạm thời gián đoạn, vui lòng thử lại sau.");
        }

        private async Task<List<string>> DiscoverAvailableChatModelsAsync(
            string baseUrl,
            string apiKey,
            CancellationToken cancellationToken)
        {
            const string discoveredCacheKey = "ai_agent_discovered_models_v1";
            if (_memoryCache.TryGetValue(discoveredCacheKey, out List<string>? cachedList) &&
                cachedList != null &&
                cachedList.Count > 0)
            {
                return cachedList;
            }

            try
            {
                using var req = new HttpRequestMessage(HttpMethod.Get, $"{baseUrl}/models?pageSize=100");
                req.Headers.Add("x-goog-api-key", apiKey);

                using var cts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
                cts.CancelAfter(TimeSpan.FromSeconds(10));

                using HttpResponseMessage res = await _httpClient.SendAsync(req, cts.Token);
                if (!res.IsSuccessStatusCode)
                {
                    return new List<string>();
                }

                string body = await res.Content.ReadAsStringAsync(cancellationToken);
                using JsonDocument doc = JsonDocument.Parse(body);

                if (!doc.RootElement.TryGetProperty("models", out JsonElement modelsArr) ||
                    modelsArr.ValueKind != JsonValueKind.Array)
                {
                    return new List<string>();
                }

                string[] excludedTokens =
                {
                    "embedding", "imagen", "veo", "tts", "audio", "robotics",
                    "computer-use", "deep-research", "aqa", "image", "live",
                    "transcribe", "vision"
                };

                var ranked = new List<(string Name, int Score)>();

                foreach (JsonElement item in modelsArr.EnumerateArray())
                {
                    string? rawName = item.TryGetProperty("name", out JsonElement nameEl)
                        ? nameEl.GetString()
                        : null;
                    if (string.IsNullOrWhiteSpace(rawName)) continue;

                    string cleanName = NormalizeModelName(rawName);
                    if (!cleanName.StartsWith("gemini-", StringComparison.OrdinalIgnoreCase)) continue;

                    if (excludedTokens.Any(tok => cleanName.Contains(tok, StringComparison.OrdinalIgnoreCase)))
                        continue;

                    bool supportsGenerateContent = item.TryGetProperty("supportedGenerationMethods", out JsonElement methodsEl) &&
                        methodsEl.ValueKind == JsonValueKind.Array &&
                        methodsEl.EnumerateArray().Any(m =>
                            string.Equals(m.GetString(), "generateContent", StringComparison.OrdinalIgnoreCase));

                    if (!supportsGenerateContent) continue;

                    int score = ScoreGeminiModel(cleanName);
                    ranked.Add((cleanName, score));
                }

                List<string> result = ranked
                    .OrderByDescending(x => x.Score)
                    .ThenBy(x => x.Name.Length)
                    .Select(x => x.Name)
                    .Distinct(StringComparer.OrdinalIgnoreCase)
                    .ToList();

                if (result.Count > 0)
                {
                    _memoryCache.Set(discoveredCacheKey, result, TimeSpan.FromMinutes(30));
                }

                return result;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Khong the lay danh sach models tu Gemini API.");
                return new List<string>();
            }
        }

        private static int ScoreGeminiModel(string name)
        {
            bool isUnstable =
                name.Contains("preview", StringComparison.OrdinalIgnoreCase) ||
                name.Contains("exp", StringComparison.OrdinalIgnoreCase) ||
                name.Contains("thinking", StringComparison.OrdinalIgnoreCase);

            int score;
            if (name.Contains("flash", StringComparison.OrdinalIgnoreCase))
            {
                bool isLite = name.Contains("lite", StringComparison.OrdinalIgnoreCase);
                score = isUnstable ? 850 : (isLite ? 1250 : 1300);
            }
            else if (name.Contains("pro", StringComparison.OrdinalIgnoreCase))
            {
                score = isUnstable ? 400 : 600;
            }
            else
            {
                score = isUnstable ? 350 : 700;
            }

            Match verMatch = Regex.Match(name, @"gemini-(\d+)(?:\.(\d+))?", RegexOptions.IgnoreCase);
            if (verMatch.Success && int.TryParse(verMatch.Groups[1].Value, out int major))
            {
                int minor = int.TryParse(verMatch.Groups[2].Value, out int m) ? m : 0;
                score += major * 20 + minor * 2;
            }

            if (name.Contains("3.5-flash", StringComparison.OrdinalIgnoreCase)) score += 200;
            else if (name.Contains("3-flash", StringComparison.OrdinalIgnoreCase)) score += 120;

            if (name.Contains("latest", StringComparison.OrdinalIgnoreCase)) score += 10;

            return score;
        }

        private static string NormalizeModelName(string? raw)
        {
            string s = (raw ?? string.Empty).Trim().Trim('"', '\'');
            if (s.StartsWith("models/", StringComparison.OrdinalIgnoreCase))
            {
                s = s["models/".Length..];
            }
            return string.IsNullOrWhiteSpace(s) ? "gemini-3.5-flash-preview" : s;
        }

        // =====================================================
        // STOREFRONT TOOL EXECUTION (PUBLIC + CUSTOMER ONLY)
        // =====================================================

        private async Task<object> ExecuteStorefrontToolAsync(
            string name,
            JsonElement args,
            Guid? khachHangId,
            List<AiUiActionDto> actions,
            AgentExecutionState state,
            CancellationToken ct)
        {
            try
            {
                switch (name)
                {
                    case "lay_thong_tin_pho_bien_cua_hang":
                    {
                        state.UsedCachedPopularData = true;
                        var snapshot = await _storefrontCache.LaySnapshotCongKhaiAsync(ct);
                        string nhom = GetString(args, "nhom")?.ToLowerInvariant() ?? "tat_ca";

                        return nhom switch
                        {
                            "ban_chay" => new { snapshot.CapNhatLucVn, snapshot.HetHanLucVn, snapshot.BanChayNhat },
                            "noi_bat" => new { snapshot.CapNhatLucVn, snapshot.HetHanLucVn, snapshot.NoiBatHot },
                            "moi_nhat" => new { snapshot.CapNhatLucVn, snapshot.HetHanLucVn, snapshot.MoiNhat },
                            "giam_gia" => new { snapshot.CapNhatLucVn, snapshot.HetHanLucVn, snapshot.DangGiamGia },
                            "co_3d" => new { snapshot.CapNhatLucVn, snapshot.HetHanLucVn, snapshot.CoMoHinh3D },
                            "bo_loc_danh_muc" => new
                            {
                                snapshot.CapNhatLucVn,
                                snapshot.DanhMucs,
                                snapshot.ThuongHieus,
                                snapshot.MauSacs,
                                snapshot.KichCos,
                            },
                            _ => snapshot,
                        };
                    }

                    case "tim_kiem_san_pham":
                    {
                        var snapshot = await _storefrontCache.LaySnapshotCongKhaiAsync(ct);
                        string? tuKhoa = GetString(args, "tu_khoa");
                        string? danhMuc = GetString(args, "danh_muc");
                        string? thuongHieu = GetString(args, "thuong_hieu");
                        string? mauSac = GetString(args, "mau_sac");
                        string? kichCo = GetString(args, "kich_co");
                        decimal? giaTu = GetDecimal(args, "gia_tu");
                        decimal? giaDen = GetDecimal(args, "gia_den");
                        bool? chiCo3D = GetBool(args, "chi_co_3d");
                        string sapXep = GetString(args, "sap_xep") ?? "moi-nhat";
                        int trang = Math.Max(1, GetInt(args, "trang") ?? 1);

                        var query = new SanPhamQueryDto
                        {
                            Trang = trang,
                            KichThuocTrang = 10,
                            TuKhoa = tuKhoa,
                            DanhMucId = ResolveCatalogId(snapshot.DanhMucs, danhMuc),
                            ThuongHieuId = ResolveCatalogId(snapshot.ThuongHieus, thuongHieu),
                            MauSacId = ResolveCatalogId(snapshot.MauSacs, mauSac),
                            KichCoId = ResolveCatalogId(snapshot.KichCos, kichCo),
                            GiaTu = giaTu,
                            GiaDen = giaDen,
                            CoMoHinh3D = chiCo3D,
                            SapXep = sapXep,
                        };

                        var ketQua = await _sanPhamService.LayDanhSachCongKhaiAsync(query, ct);
                        return new
                        {
                            ketQua.TongSoBanGhi,
                            ketQua.Trang,
                            ketQua.TongSoTrang,
                            Items = ketQua.Items.Select(sp => new
                            {
                                sp.Ten,
                                sp.Slug,
                                sp.TenDanhMuc,
                                sp.TenThuongHieu,
                                sp.ChatLieu,
                                sp.DoiTuong,
                                sp.NoiBat,
                                sp.GiaThapNhat,
                                sp.GiaCaoNhat,
                                sp.ConHang,
                                sp.CoMoHinh3D,
                            }),
                        };
                    }

                    case "xem_chi_tiet_san_pham":
                    {
                        string? slugHoacTen = GetString(args, "slug_hoac_ten");
                        if (string.IsNullOrWhiteSpace(slugHoacTen))
                        {
                            return new { found = false, message = "Thiếu slug hoặc tên sản phẩm." };
                        }

                        string slug = slugHoacTen.Trim();
                        var chiTiet = await _sanPhamService.LayChiTietCongKhaiAsync(slug, ct);

                        if (chiTiet == null)
                        {
                            var search = await _sanPhamService.LayDanhSachCongKhaiAsync(
                                new SanPhamQueryDto { TuKhoa = slug, KichThuocTrang = 5, Trang = 1 },
                                ct);
                            var first = search.Items.FirstOrDefault();
                            if (first != null)
                            {
                                chiTiet = await _sanPhamService.LayChiTietCongKhaiAsync(first.Slug, ct);
                            }
                        }

                        if (chiTiet == null)
                        {
                            return new { found = false, message = "Không tìm thấy sản phẩm đang bán phù hợp trong cơ sở dữ liệu." };
                        }

                        bool co3D = chiTiet.AnhSanPhams.Any(a =>
                            string.Equals(a.LoaiMedia, "mo_hinh_3d", StringComparison.OrdinalIgnoreCase) ||
                            a.DuongDanAnh.Split('?', '#')[0].EndsWith(".glb", StringComparison.OrdinalIgnoreCase));

                        return new
                        {
                            found = true,
                            chiTiet.Ten,
                            chiTiet.Slug,
                            chiTiet.TenDanhMuc,
                            chiTiet.TenThuongHieu,
                            chiTiet.MoTa,
                            chiTiet.ChatLieu,
                            chiTiet.DoiTuong,
                            chiTiet.NoiBat,
                            chiTiet.GiaThapNhat,
                            chiTiet.GiaCaoNhat,
                            chiTiet.ConHang,
                            CoMoHinh3D = co3D,
                            BienThes = chiTiet.BienThes.Select(bt => new
                            {
                                bt.TenKichCo,
                                bt.TenMauSac,
                                bt.MaHex,
                                bt.GiaBan,
                                bt.GiaNiemYet,
                                bt.ConHang,
                                bt.SoLuongTon,
                            }),
                        };
                    }

                    case "xem_gio_hang_cua_toi":
                    {
                        if (!khachHangId.HasValue)
                        {
                            return new { authenticated = false, message = "Khách hàng chưa đăng nhập." };
                        }

                        var gioHang = await _gioHangService.LayGioHangAsync(khachHangId.Value, ct);
                        return new
                        {
                            authenticated = true,
                            gioHang.TongSoLuong,
                            gioHang.TongTien,
                            Items = gioHang.Items.Select(i => new
                            {
                                i.Id,
                                i.TenSanPham,
                                i.Slug,
                                i.TenMauSac,
                                i.TenKichCo,
                                i.GiaBan,
                                i.SoLuong,
                                i.ThanhTien,
                                i.ConTheMua,
                                i.SoLuongTon,
                            }),
                        };
                    }

                    case "xem_dia_chi_cua_toi":
                    {
                        if (!khachHangId.HasValue)
                        {
                            return new { authenticated = false, message = "Khách hàng chưa đăng nhập." };
                        }

                        var diaChis = await _diaChiService.LayDanhSachAsync(khachHangId.Value, ct);
                        return new { authenticated = true, Items = diaChis };
                    }

                    case "xem_don_hang_cua_toi":
                    {
                        if (!khachHangId.HasValue)
                        {
                            return new { authenticated = false, message = "Khách hàng chưa đăng nhập." };
                        }

                        string? maDonHang = GetString(args, "ma_don_hang");
                        string? trangThai = GetString(args, "trang_thai");

                        if (!string.IsNullOrWhiteSpace(maDonHang))
                        {
                            if (Guid.TryParse(maDonHang.Trim(), out Guid donHangGuid))
                            {
                                var chiTiet = await _donHangService.LayChiTietCuaToiAsync(khachHangId.Value, donHangGuid, ct);
                                return chiTiet == null
                                    ? new { authenticated = true, found = false }
                                    : new { authenticated = true, found = true, DonHang = chiTiet };
                            }

                            var timDon = await _context.DonHangs
                                .AsNoTracking()
                                .Where(d => d.NguoiDungId == khachHangId.Value &&
                                            d.MaDonHang.ToLower() == maDonHang.Trim().ToLower())
                                .Select(d => d.Id)
                                .FirstOrDefaultAsync(ct);

                            if (timDon != Guid.Empty)
                            {
                                var chiTiet = await _donHangService.LayChiTietCuaToiAsync(khachHangId.Value, timDon, ct);
                                return new { authenticated = true, found = chiTiet != null, DonHang = chiTiet };
                            }

                            return new { authenticated = true, found = false, message = "Không tìm thấy đơn hàng với mã này." };
                        }

                        var ds = await _donHangService.LayDanhSachCuaToiAsync(khachHangId.Value, 1, 10, trangThai, ct);
                        return new { authenticated = true, ds.TongSoBanGhi, ds.Items };
                    }

                    case "dieu_huong_khach_hang":
                        return await HandleStorefrontNavigateAsync(args, khachHangId, actions, ct);

                    case "dien_ban_nhap_khach_hang":
                        return await HandleStorefrontPrefillAsync(args, khachHangId, actions, ct);

                    default:
                        return new { error = $"Tool không hợp lệ trên trang bán hàng: {name}" };
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Loi thuc thi storefront tool {ToolName}", name);
                return new { error = "Không thể truy vấn dữ liệu lúc này." };
            }
        }

        private async Task<object> HandleStorefrontNavigateAsync(
            JsonElement args,
            Guid? khachHangId,
            List<AiUiActionDto> actions,
            CancellationToken ct)
        {
            string trang = (GetString(args, "trang") ?? "trang_chu").Trim().ToLowerInvariant();
            var snapshot = await _storefrontCache.LaySnapshotCongKhaiAsync(ct);

            string route;
            string label;
            string? targetType = null;
            Dictionary<string, object?>? payload = null;

            bool yeuCauDangNhap = trang is "gio_hang" or "dia_chi" or "thanh_toan" or "don_hang" or "chi_tiet_don_hang" or "tai_khoan";
            if (yeuCauDangNhap && !khachHangId.HasValue)
            {
                AddActionIfValid(actions, isAdmin: false, new AiUiActionDto
                {
                    Type = "navigate",
                    Route = "/dang-nhap",
                    Label = "Mở trang Đăng nhập",
                    Summary = "Bạn cần đăng nhập tài khoản khách hàng trước khi truy cập trang này.",
                });
                return new { ok = true, redirectedToLogin = true, route = "/dang-nhap" };
            }

            switch (trang)
            {
                case "trang_chu":
                    route = "/";
                    label = "Về Trang chủ";
                    break;

                case "san_pham":
                {
                    var filter = new Dictionary<string, object?>();
                    string? tuKhoa = GetString(args, "tu_khoa");
                    Guid? danhMucId = ResolveCatalogId(snapshot.DanhMucs, GetString(args, "danh_muc"));
                    Guid? thuongHieuId = ResolveCatalogId(snapshot.ThuongHieus, GetString(args, "thuong_hieu"));
                    Guid? mauSacId = ResolveCatalogId(snapshot.MauSacs, GetString(args, "mau_sac"));
                    Guid? kichCoId = ResolveCatalogId(snapshot.KichCos, GetString(args, "kich_co"));
                    decimal? giaTu = GetDecimal(args, "gia_tu");
                    decimal? giaDen = GetDecimal(args, "gia_den");
                    string? sapXep = GetString(args, "sap_xep");
                    bool? co3D = GetBool(args, "co_mo_hinh_3d");

                    if (!string.IsNullOrWhiteSpace(tuKhoa)) filter["tuKhoa"] = tuKhoa;
                    if (danhMucId.HasValue) filter["danhMucId"] = danhMucId.Value.ToString();
                    if (thuongHieuId.HasValue) filter["thuongHieuId"] = thuongHieuId.Value.ToString();
                    if (mauSacId.HasValue) filter["mauSacId"] = mauSacId.Value.ToString();
                    if (kichCoId.HasValue) filter["kichCoId"] = kichCoId.Value.ToString();
                    if (giaTu.HasValue) filter["giaTu"] = giaTu.Value.ToString(CultureInfo.InvariantCulture);
                    if (giaDen.HasValue) filter["giaDen"] = giaDen.Value.ToString(CultureInfo.InvariantCulture);
                    if (!string.IsNullOrWhiteSpace(sapXep)) filter["sapXep"] = sapXep;
                    if (co3D.HasValue) filter["coMoHinh3D"] = co3D.Value;

                    route = co3D == true ? "/san-pham?coMoHinh3D=true" : "/san-pham";
                    label = "Mở trang Sản phẩm";
                    if (filter.Count > 0)
                    {
                        targetType = "storefront_products_filter";
                        payload = filter;
                    }
                    break;
                }

                case "chi_tiet_san_pham":
                {
                    string? slugInput = GetString(args, "slug_san_pham");
                    var product = await ResolvePublicProductAsync(slugInput, ct);
                    if (product == null)
                    {
                        return new { ok = false, message = "Không tìm thấy sản phẩm đang bán để điều hướng." };
                    }
                    route = $"/san-pham/{product.Slug}";
                    label = $"Xem {product.Ten}";
                    if (GetBool(args, "che_do_xem_3d") == true)
                    {
                        targetType = "storefront_product_detail";
                        payload = new Dictionary<string, object?> { ["cheDoXem"] = "3d" };
                    }
                    break;
                }

                case "gio_hang":
                    route = "/gio-hang";
                    label = "Mở Giỏ hàng";
                    break;

                case "dia_chi":
                    route = "/dia-chi";
                    label = "Mở Sổ địa chỉ";
                    break;

                case "thanh_toan":
                    route = "/thanh-toan";
                    label = "Mở trang Thanh toán";
                    break;

                case "don_hang":
                {
                    route = "/don-hang";
                    label = "Mở Đơn hàng của tôi";
                    string? trangThaiDon = GetString(args, "trang_thai_don");
                    if (!string.IsNullOrWhiteSpace(trangThaiDon))
                    {
                        targetType = "storefront_orders_filter";
                        payload = new Dictionary<string, object?> { ["trangThai"] = trangThaiDon };
                    }
                    break;
                }

                case "chi_tiet_don_hang":
                {
                    string? donHangIdRaw = GetString(args, "don_hang_id");
                    if (!Guid.TryParse(donHangIdRaw, out Guid donHangId))
                    {
                        return new { ok = false, message = "Thiếu ID đơn hàng hợp lệ." };
                    }
                    route = $"/don-hang/{donHangId}";
                    label = "Xem chi tiết đơn hàng";
                    break;
                }

                case "tai_khoan":
                    route = "/tai-khoan";
                    label = "Mở Tài khoản";
                    break;

                case "dang_nhap":
                    route = "/dang-nhap";
                    label = "Mở trang Đăng nhập";
                    break;

                case "dang_ky":
                    route = "/dang-ky";
                    label = "Mở trang Đăng ký";
                    break;

                case "quen_mat_khau":
                    route = "/quen-mat-khau";
                    label = "Mở trang Quên mật khẩu";
                    break;

                default:
                    return new { ok = false, message = "Trang yêu cầu không hợp lệ." };
            }

            AddActionIfValid(actions, isAdmin: false, new AiUiActionDto
            {
                Type = targetType != null ? "apply_filter" : "navigate",
                Route = route,
                TargetType = targetType,
                Label = label,
                Payload = payload,
            });

            return new { ok = true, route };
        }

        private async Task<object> HandleStorefrontPrefillAsync(
            JsonElement args,
            Guid? khachHangId,
            List<AiUiActionDto> actions,
            CancellationToken ct)
        {
            string loaiForm = (GetString(args, "loai_form") ?? string.Empty).Trim().ToLowerInvariant();
            var snapshot = await _storefrontCache.LaySnapshotCongKhaiAsync(ct);

            switch (loaiForm)
            {
                case "them_vao_gio":
                {
                    var product = await ResolvePublicProductAsync(GetString(args, "slug_san_pham"), ct);
                    if (product == null)
                    {
                        return new { ok = false, message = "Không tìm thấy sản phẩm đang bán để điền sẵn." };
                    }

                    Guid? mauSacId = ResolveCatalogId(snapshot.MauSacs, GetString(args, "mau_sac"));
                    Guid? kichCoId = ResolveCatalogId(snapshot.KichCos, GetString(args, "kich_co"));
                    int soLuong = Math.Clamp(GetInt(args, "so_luong") ?? 1, 1, 99);
                    bool muaNgay = GetBool(args, "mua_ngay") == true;

                    var payload = new Dictionary<string, object?>
                    {
                        ["mauSacId"] = mauSacId?.ToString(),
                        ["kichCoId"] = kichCoId?.ToString(),
                        ["soLuong"] = soLuong,
                        ["muaNgay"] = muaNgay,
                    };

                    AddActionIfValid(actions, isAdmin: false, new AiUiActionDto
                    {
                        Type = "prefill_draft",
                        Route = $"/san-pham/{product.Slug}",
                        TargetType = "storefront_add_to_cart",
                        Label = muaNgay ? $"Mở bản nháp Mua ngay: {product.Ten}" : $"Chọn sẵn biến thể: {product.Ten}",
                        Summary = $"Đã chọn sẵn thông tin cho {product.Ten} (số lượng {soLuong}). Bạn kiểm tra lại và tự bấm xác nhận.",
                        Payload = payload,
                    });
                    return new { ok = true, route = $"/san-pham/{product.Slug}", draftOnly = true };
                }

                case "them_dia_chi":
                case "sua_dia_chi":
                {
                    if (!khachHangId.HasValue)
                    {
                        AddActionIfValid(actions, isAdmin: false, new AiUiActionDto
                        {
                            Type = "navigate",
                            Route = "/dang-nhap",
                            Label = "Đăng nhập để cập nhật địa chỉ",
                        });
                        return new { ok = true, redirectedToLogin = true };
                    }

                    var payload = new Dictionary<string, object?>
                    {
                        ["mode"] = loaiForm == "sua_dia_chi" ? "edit" : "create",
                        ["diaChiId"] = GetString(args, "dia_chi_id"),
                        ["tenNguoiNhan"] = GetString(args, "ten_nguoi_nhan"),
                        ["soDienThoai"] = GetString(args, "so_dien_thoai"),
                        ["tinhThanh"] = GetString(args, "tinh_thanh"),
                        ["quanHuyen"] = GetString(args, "quan_huyen"),
                        ["phuongXa"] = GetString(args, "phuong_xa"),
                        ["diaChiChiTiet"] = GetString(args, "dia_chi_chi_tiet"),
                        ["laMacDinh"] = GetBool(args, "la_mac_dinh"),
                    };

                    AddActionIfValid(actions, isAdmin: false, new AiUiActionDto
                    {
                        Type = "prefill_draft",
                        Route = "/dia-chi",
                        TargetType = "storefront_address_draft",
                        Label = loaiForm == "sua_dia_chi" ? "Mở bản nháp Sửa địa chỉ" : "Mở bản nháp Thêm địa chỉ",
                        Summary = "FS đã mở biểu mẫu và điền sẵn thông tin địa chỉ nháp. Bạn kiểm tra rồi tự bấm Lưu nhé.",
                        Payload = payload,
                    });
                    return new { ok = true, route = "/dia-chi", draftOnly = true };
                }

                case "thanh_toan":
                {
                    if (!khachHangId.HasValue)
                    {
                        AddActionIfValid(actions, isAdmin: false, new AiUiActionDto
                        {
                            Type = "navigate",
                            Route = "/dang-nhap",
                            Label = "Đăng nhập để thanh toán",
                        });
                        return new { ok = true, redirectedToLogin = true };
                    }

                    string? pt = GetString(args, "phuong_thuc_thanh_toan")?.Trim().ToLowerInvariant();
                    if (pt is not ("cod" or "chuyen_khoan"))
                    {
                        pt = null;
                    }

                    var payload = new Dictionary<string, object?>
                    {
                        ["diaChiId"] = GetString(args, "dia_chi_id"),
                        ["phuongThucThanhToan"] = pt,
                        ["ghiChuKhachHang"] = GetString(args, "ghi_chu_khach_hang"),
                    };

                    AddActionIfValid(actions, isAdmin: false, new AiUiActionDto
                    {
                        Type = "prefill_draft",
                        Route = "/thanh-toan",
                        TargetType = "storefront_checkout_draft",
                        Label = "Mở bản nháp Thanh toán",
                        Summary = "FS đã mở trang Thanh toán và chọn sẵn thông tin nháp. Bạn kiểm tra lại đơn hàng rồi tự bấm Đặt hàng nhé.",
                        Payload = payload,
                    });
                    return new { ok = true, route = "/thanh-toan", draftOnly = true };
                }

                case "huy_don_hang":
                {
                    if (!khachHangId.HasValue)
                    {
                        AddActionIfValid(actions, isAdmin: false, new AiUiActionDto
                        {
                            Type = "navigate",
                            Route = "/dang-nhap",
                            Label = "Đăng nhập để xem đơn hàng",
                        });
                        return new { ok = true, redirectedToLogin = true };
                    }

                    if (!Guid.TryParse(GetString(args, "don_hang_id"), out Guid donHangId))
                    {
                        return new { ok = false, message = "Thiếu ID đơn hàng hợp lệ để mở bản nháp hủy." };
                    }

                    var payload = new Dictionary<string, object?>
                    {
                        ["lyDoHuy"] = GetString(args, "ly_do_huy") ?? string.Empty,
                    };

                    AddActionIfValid(actions, isAdmin: false, new AiUiActionDto
                    {
                        Type = "prefill_draft",
                        Route = $"/don-hang/{donHangId}",
                        TargetType = "storefront_cancel_order_draft",
                        Label = "Mở bản nháp Hủy đơn hàng",
                        Summary = "FS đã mở form hủy đơn và điền sẵn lý do nháp. Bạn tự bấm Xác nhận hủy đơn nếu chắc chắn nhé.",
                        Payload = payload,
                    });
                    return new { ok = true, route = $"/don-hang/{donHangId}", draftOnly = true };
                }

                default:
                    return new { ok = false, message = "Loại bản nháp không hợp lệ." };
            }
        }

        // =====================================================
        // ADMIN TOOL EXECUTION (READ/SELECT + NAVIGATE + DRAFT)
        // =====================================================

        private async Task<object> ExecuteAdminToolAsync(
            string name,
            JsonElement args,
            List<AiUiActionDto> actions,
            CancellationToken ct)
        {
            try
            {
                switch (name)
                {
                    case "admin_xem_bao_cao_tong_quan":
                    {
                        string? ky = GetString(args, "ky");
                        int? nam = GetInt(args, "nam");
                        int? thang = GetInt(args, "thang");
                        string? ngay = GetString(args, "ngay");
                        var baoCao = await _baoCaoAdminService.LayBaoCaoTongQuanAsync(ky, nam, thang, ngay, ct);
                        return baoCao;
                    }

                    case "admin_truy_van_san_pham":
                    {
                        string? idRaw = GetString(args, "san_pham_id");
                        if (Guid.TryParse(idRaw, out Guid sanPhamId))
                        {
                            var chiTiet = await _sanPhamService.LayChiTietAdminAsync(sanPhamId, ct);
                            return chiTiet == null
                                ? new { found = false, message = "Không tìm thấy sản phẩm." }
                                : new { found = true, SanPham = chiTiet };
                        }

                        string? tuKhoa = GetString(args, "tu_khoa");
                        string? trangThai = GetString(args, "trang_thai");
                        var ds = await _sanPhamService.LayDanhSachAdminAsync(tuKhoa, ct);
                        if (!string.IsNullOrWhiteSpace(trangThai))
                        {
                            ds = ds.Where(x => string.Equals(x.TrangThai, trangThai.Trim(), StringComparison.OrdinalIgnoreCase)).ToList();
                        }

                        return new
                        {
                            TongSo = ds.Count,
                            Items = ds.Take(20).ToList(),
                        };
                    }

                    case "admin_truy_van_danh_muc_bo_tro":
                    {
                        string loai = (GetString(args, "loai") ?? "tat_ca").Trim().ToLowerInvariant();
                        return loai switch
                        {
                            "danh_muc" => new { DanhMucs = await _danhMucService.LayDanhSachAsync(true, ct) },
                            "thuong_hieu" => new { ThuongHieus = await _thuongHieuService.LayDanhSachAsync(true, ct) },
                            "kich_co" => new { KichCos = await _kichCoService.LayDanhSachAsync(true, ct) },
                            "mau_sac" => new { MauSacs = await _mauSacService.LayDanhSachAsync(true, ct) },
                            _ => new
                            {
                                DanhMucs = await _danhMucService.LayDanhSachAsync(true, ct),
                                ThuongHieus = await _thuongHieuService.LayDanhSachAsync(true, ct),
                                KichCos = await _kichCoService.LayDanhSachAsync(true, ct),
                                MauSacs = await _mauSacService.LayDanhSachAsync(true, ct),
                            },
                        };
                    }

                    case "admin_truy_van_ton_kho":
                    {
                        string? bienTheRaw = GetString(args, "bien_the_id");
                        if (Guid.TryParse(bienTheRaw, out Guid bienTheId))
                        {
                            var chiTiet = await _tonKhoService.LayChiTietAsync(bienTheId, ct);
                            if (chiTiet == null)
                            {
                                return new { found = false, message = "Không tìm thấy biến thể tồn kho." };
                            }

                            object? lichSu = null;
                            if (GetBool(args, "xem_lich_su") == true)
                            {
                                lichSu = await _tonKhoService.LayLichSuAsync(bienTheId, 1, 10, ct);
                            }

                            return new { found = true, BienThe = chiTiet, LichSu = lichSu };
                        }

                        string? tuKhoa = GetString(args, "tu_khoa");
                        bool? conHang = GetBool(args, "con_hang");
                        int trang = Math.Max(1, GetInt(args, "trang") ?? 1);
                        return await _tonKhoService.LayDanhSachAsync(tuKhoa, conHang, trang, 20, ct);
                    }

                    case "admin_truy_van_don_hang":
                    {
                        string? donHangRaw = GetString(args, "don_hang_id");
                        if (Guid.TryParse(donHangRaw, out Guid donHangId))
                        {
                            var chiTiet = await _quanTriDonHangService.LayChiTietAsync(donHangId, ct);
                            return chiTiet == null
                                ? new { found = false, message = "Không tìm thấy đơn hàng." }
                                : new { found = true, DonHang = chiTiet };
                        }

                        string? tuKhoa = GetString(args, "tu_khoa");
                        string? trangThai = GetString(args, "trang_thai");
                        int trang = Math.Max(1, GetInt(args, "trang") ?? 1);
                        return await _quanTriDonHangService.LayDanhSachAsync(trang, 15, trangThai, tuKhoa, ct);
                    }

                    case "admin_truy_van_select_tong_hop":
                        return await ExecuteAdminSelectQueryAsync(args, ct);

                    case "admin_dieu_huong_trang":
                        return HandleAdminNavigate(args, actions);

                    case "admin_dien_ban_nhap":
                        return await HandleAdminPrefillAsync(args, actions, ct);

                    default:
                        return new { error = $"Tool không tồn tại: {name}" };
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Loi thuc thi admin tool {ToolName}", name);
                return new { error = "Không thể thực hiện truy vấn dữ liệu quản trị lúc này." };
            }
        }

        private async Task<object> ExecuteAdminSelectQueryAsync(JsonElement args, CancellationToken ct)
        {
            string loai = (GetString(args, "loai_truy_van") ?? string.Empty).Trim().ToLowerInvariant();
            string? tuKhoa = GetString(args, "tu_khoa")?.Trim().ToLowerInvariant();
            int limit = Math.Clamp(GetInt(args, "gioi_han") ?? 15, 1, 30);

            switch (loai)
            {
                case "san_pham_sap_het_hang":
                {
                    var query = _context.BienTheSanPhams
                        .AsNoTracking()
                        .Where(bt => bt.SoLuongTon <= 5);

                    if (!string.IsNullOrWhiteSpace(tuKhoa))
                    {
                        query = query.Where(bt =>
                            bt.SanPham.Ten.ToLower().Contains(tuKhoa) ||
                            bt.Sku.ToLower().Contains(tuKhoa));
                    }

                    var items = await query
                        .OrderBy(bt => bt.SoLuongTon)
                        .ThenBy(bt => bt.SanPham.Ten)
                        .Take(limit)
                        .Select(bt => new
                        {
                            BienTheId = bt.Id,
                            bt.SanPhamId,
                            TenSanPham = bt.SanPham.Ten,
                            bt.Sku,
                            KichCo = bt.KichCo != null ? bt.KichCo.TenHienThi : null,
                            MauSac = bt.MauSac != null ? bt.MauSac.Ten : null,
                            bt.SoLuongTon,
                            bt.DangBan,
                        })
                        .ToListAsync(ct);

                    return new { total = items.Count, items };
                }

                case "don_cho_xac_nhan_chuyen_khoan":
                {
                    var items = await _context.DonHangs
                        .AsNoTracking()
                        .Where(d =>
                            d.PhuongThucThanhToan == "chuyen_khoan" &&
                            d.TrangThaiThanhToan != "da_thanh_toan" &&
                            d.TrangThai != "da_huy")
                        .OrderByDescending(d => d.NgayTao)
                        .Take(limit)
                        .Select(d => new
                        {
                            d.Id,
                            d.MaDonHang,
                            d.TrangThai,
                            d.TrangThaiThanhToan,
                            d.TongThanhToan,
                            d.TenNguoiNhan,
                            d.SoDienThoaiNhan,
                            d.NgayTao,
                        })
                        .ToListAsync(ct);

                    return new { total = items.Count, items };
                }

                case "thong_ke_nguoi_dung":
                {
                    int tong = await _context.NguoiDungs.AsNoTracking().CountAsync(ct);
                    int dangHoatDong = await _context.NguoiDungs.AsNoTracking().CountAsync(u => u.DangHoatDong, ct);
                    int daXacMinh = await _context.NguoiDungs.AsNoTracking().CountAsync(u => u.EmailDaXacMinh, ct);

                    var query = _context.NguoiDungs.AsNoTracking();
                    if (!string.IsNullOrWhiteSpace(tuKhoa))
                    {
                        query = query.Where(u =>
                            u.HoTen.ToLower().Contains(tuKhoa) ||
                            u.Email.ToLower().Contains(tuKhoa));
                    }

                    // Tuyet doi KHONG select MatKhauHash hay thong tin nhay cam
                    var danhSach = await query
                        .OrderByDescending(u => u.NgayTao)
                        .Take(limit)
                        .Select(u => new
                        {
                            u.Id,
                            u.HoTen,
                            u.Email,
                            u.DangHoatDong,
                            u.EmailDaXacMinh,
                            VaiTros = u.NguoiDungVaiTros.Select(r => r.VaiTro.Ma).ToList(),
                            u.NgayTao,
                        })
                        .ToListAsync(ct);

                    return new { tong, dangHoatDong, daXacMinh, danhSach };
                }

                case "nhat_ky_quan_tri":
                {
                    var items = await _context.NhatKyQuanTris
                        .AsNoTracking()
                        .OrderByDescending(n => n.NgayTao)
                        .Take(limit)
                        .Select(n => new
                        {
                            n.Id,
                            n.HanhDong,
                            n.DoiTuong,
                            n.DoiTuongId,
                            NguoiThucHien = n.NguoiThucHien != null ? n.NguoiThucHien.HoTen : null,
                            n.NgayTao,
                        })
                        .ToListAsync(ct);

                    return new { total = items.Count, items };
                }

                case "ma_giam_gia":
                {
                    var items = await _context.MaGiamGias
                        .AsNoTracking()
                        .OrderByDescending(m => m.NgayTao)
                        .Take(limit)
                        .Select(m => new
                        {
                            m.Id,
                            m.Ma,
                            m.Ten,
                            m.LoaiGiamGia,
                            m.GiaTri,
                            m.DonHangToiThieu,
                            m.TienGiamToiDa,
                            m.SoLuotDaSuDung,
                            m.SoLuotSuDungToiDa,
                            m.BatDauLuc,
                            m.KetThucLuc,
                            m.DangHoatDong,
                        })
                        .ToListAsync(ct);

                    return new { total = items.Count, items };
                }

                default:
                    return new { error = "Loại truy vấn tổng hợp không hợp lệ." };
            }
        }

        private object HandleAdminNavigate(JsonElement args, List<AiUiActionDto> actions)
        {
            string trang = (GetString(args, "trang") ?? "tong_quan").Trim().ToLowerInvariant();
            string? targetId = GetString(args, "target_id");
            Guid.TryParse(targetId, out Guid targetGuid);

            string route;
            string label;
            string? targetType = null;
            Dictionary<string, object?>? payload = null;

            switch (trang)
            {
                case "tong_quan":
                {
                    route = "/admin-preview";
                    label = "Mở Tổng quan Admin";
                    var p = new Dictionary<string, object?>();
                    string? ky = GetString(args, "ky");
                    int? nam = GetInt(args, "nam");
                    int? thang = GetInt(args, "thang");
                    string? ngay = GetString(args, "ngay");
                    string? nhom = GetString(args, "nhom_bao_cao");
                    string? chiSo = GetString(args, "chi_so_bieu_do");

                    if (!string.IsNullOrWhiteSpace(ky)) p["ky"] = ky;
                    if (nam.HasValue) p["nam"] = nam.Value;
                    if (thang.HasValue) p["thang"] = thang.Value;
                    if (!string.IsNullOrWhiteSpace(ngay)) p["ngay"] = ngay;
                    if (!string.IsNullOrWhiteSpace(nhom)) p["nhomBaoCao"] = nhom;
                    if (!string.IsNullOrWhiteSpace(chiSo)) p["chiSoBieuDoDon"] = chiSo;
                    if (p.Count > 0)
                    {
                        targetType = "admin_dashboard_filter";
                        payload = p;
                    }
                    break;
                }

                case "san_pham":
                {
                    route = "/admin-preview/san-pham";
                    label = "Mở Quản lý sản phẩm";
                    var p = new Dictionary<string, object?>();
                    string? tuKhoa = GetString(args, "tu_khoa");
                    string? trangThai = GetString(args, "trang_thai");
                    if (tuKhoa != null) p["tuKhoa"] = tuKhoa;
                    if (trangThai != null) p["trangThai"] = trangThai;
                    if (p.Count > 0)
                    {
                        targetType = "admin_products_filter";
                        payload = p;
                    }
                    break;
                }

                case "them_san_pham":
                    route = "/admin-preview/san-pham/them";
                    label = "Mở trang Thêm sản phẩm";
                    break;

                case "chi_tiet_san_pham":
                    if (targetGuid == Guid.Empty) return new { ok = false, message = "Thiếu target_id sản phẩm hợp lệ." };
                    route = $"/admin-preview/san-pham/{targetGuid}";
                    label = "Mở Chi tiết sản phẩm (Admin)";
                    break;

                case "sua_san_pham":
                    if (targetGuid == Guid.Empty) return new { ok = false, message = "Thiếu target_id sản phẩm hợp lệ." };
                    route = $"/admin-preview/san-pham/{targetGuid}/chinh-sua";
                    label = "Mở Chỉnh sửa sản phẩm";
                    break;

                case "danh_muc":
                case "thuong_hieu":
                case "kich_co":
                case "mau_sac":
                {
                    string slug = trang.Replace('_', '-');
                    route = $"/admin-preview/{slug}";
                    label = $"Mở Quản lý {slug}";
                    string? tuKhoa = GetString(args, "tu_khoa");
                    if (!string.IsNullOrWhiteSpace(tuKhoa))
                    {
                        targetType = "admin_catalog_filter";
                        payload = new Dictionary<string, object?>
                        {
                            ["loai"] = slug,
                            ["tuKhoa"] = tuKhoa,
                        };
                    }
                    break;
                }

                case "ton_kho":
                {
                    route = "/admin-preview/ton-kho";
                    label = "Mở Quản lý tồn kho";
                    var p = new Dictionary<string, object?>();
                    string? tuKhoa = GetString(args, "tu_khoa");
                    string? conHang = GetString(args, "con_hang");
                    if (tuKhoa != null) p["tuKhoa"] = tuKhoa;
                    if (conHang != null) p["conHang"] = conHang;
                    if (p.Count > 0)
                    {
                        targetType = "admin_inventory_filter";
                        payload = p;
                    }
                    break;
                }

                case "chi_tiet_ton_kho":
                    if (targetGuid == Guid.Empty) return new { ok = false, message = "Thiếu target_id biến thể hợp lệ." };
                    route = $"/admin-preview/ton-kho/{targetGuid}";
                    label = "Mở Chi tiết tồn kho";
                    break;

                case "don_hang":
                case "van_chuyen":
                {
                    route = trang == "van_chuyen" ? "/admin-preview/van-chuyen" : "/admin-preview/don-hang";
                    label = trang == "van_chuyen" ? "Mở Quản lý vận chuyển" : "Mở Quản lý đơn hàng";
                    var p = new Dictionary<string, object?>();
                    string? tuKhoa = GetString(args, "tu_khoa");
                    string? trangThai = GetString(args, "trang_thai");
                    if (tuKhoa != null) p["tuKhoa"] = tuKhoa;
                    if (trangThai != null) p["trangThai"] = trangThai;
                    if (p.Count > 0)
                    {
                        targetType = "admin_orders_filter";
                        payload = p;
                    }
                    break;
                }

                case "chi_tiet_don_hang":
                    if (targetGuid == Guid.Empty) return new { ok = false, message = "Thiếu target_id đơn hàng hợp lệ." };
                    route = $"/admin-preview/don-hang/{targetGuid}";
                    label = "Mở Chi tiết đơn hàng (Admin)";
                    break;

                default:
                    return new { ok = false, message = "Trang quản trị không hợp lệ." };
            }

            AddActionIfValid(actions, isAdmin: true, new AiUiActionDto
            {
                Type = targetType != null ? "apply_filter" : "navigate",
                Route = route,
                TargetType = targetType,
                Label = label,
                Payload = payload,
            });

            return new { ok = true, route };
        }

        private async Task<object> HandleAdminPrefillAsync(
            JsonElement args,
            List<AiUiActionDto> actions,
            CancellationToken ct)
        {
            string loaiForm = (GetString(args, "loai_form") ?? string.Empty).Trim().ToLowerInvariant();
            Guid.TryParse(GetString(args, "target_id"), out Guid targetId);
            Guid.TryParse(GetString(args, "bien_the_id"), out Guid bienTheId);

            switch (loaiForm)
            {
                case "tao_san_pham":
                case "sua_san_pham":
                {
                    bool laSua = loaiForm == "sua_san_pham";
                    if (laSua && targetId == Guid.Empty)
                    {
                        return new { ok = false, message = "Thiếu target_id sản phẩm để mở bản nháp chỉnh sửa." };
                    }

                    Guid? danhMucId = await ResolveAdminDanhMucIdAsync(GetString(args, "danh_muc"), ct);
                    Guid? thuongHieuId = await ResolveAdminThuongHieuIdAsync(GetString(args, "thuong_hieu"), ct);
                    Guid? kichCoId = await ResolveAdminKichCoIdAsync(GetString(args, "kich_co"), ct);
                    Guid? mauSacId = await ResolveAdminMauSacIdAsync(GetString(args, "mau_sac"), ct);

                    var payload = new Dictionary<string, object?>
                    {
                        ["ten"] = GetString(args, "ten"),
                        ["danhMucId"] = danhMucId?.ToString(),
                        ["thuongHieuId"] = thuongHieuId?.ToString(),
                        ["moTa"] = GetString(args, "mo_ta"),
                        ["chatLieu"] = GetString(args, "chat_lieu"),
                        ["doiTuong"] = GetString(args, "doi_tuong"),
                        ["noiBat"] = GetBool(args, "noi_bat"),
                    };

                    if (!laSua)
                    {
                        string? sku = GetString(args, "sku");
                        decimal? giaBan = GetDecimal(args, "gia_ban");
                        decimal? giaNiemYet = GetDecimal(args, "gia_niem_yet");
                        int? soLuongTon = GetInt(args, "so_luong_ton");

                        if (kichCoId.HasValue || mauSacId.HasValue || !string.IsNullOrWhiteSpace(sku) || giaBan.HasValue)
                        {
                            payload["bienTheDauTien"] = new Dictionary<string, object?>
                            {
                                ["kichCoId"] = kichCoId?.ToString() ?? "",
                                ["mauSacId"] = mauSacId?.ToString() ?? "",
                                ["sku"] = sku ?? "",
                                ["giaBan"] = giaBan.HasValue ? giaBan.Value.ToString(CultureInfo.InvariantCulture) : "",
                                ["giaNiemYet"] = giaNiemYet.HasValue ? giaNiemYet.Value.ToString(CultureInfo.InvariantCulture) : "",
                                ["soLuongTon"] = (soLuongTon ?? 0).ToString(CultureInfo.InvariantCulture),
                            };
                        }
                    }

                    string route = laSua
                        ? $"/admin-preview/san-pham/{targetId}/chinh-sua"
                        : "/admin-preview/san-pham/them";

                    AddActionIfValid(actions, isAdmin: true, new AiUiActionDto
                    {
                        Type = "prefill_draft",
                        Route = route,
                        TargetType = laSua ? "admin_product_edit_draft" : "admin_product_create_draft",
                        Label = laSua ? "Mở bản nháp Sửa sản phẩm" : "Mở bản nháp Tạo sản phẩm",
                        Summary = "FS đã điền sẵn bản nháp thông tin sản phẩm. Vui lòng kiểm tra và tự bấm Lưu.",
                        Payload = payload,
                    });
                    return new { ok = true, route, draftOnly = true };
                }

                case "doi_trang_thai_san_pham":
                {
                    if (targetId == Guid.Empty) return new { ok = false, message = "Thiếu target_id sản phẩm." };
                    string? trangThai = GetString(args, "trang_thai_san_pham");
                    if (string.IsNullOrWhiteSpace(trangThai)) return new { ok = false, message = "Thiếu trang_thai_san_pham." };

                    string route = $"/admin-preview/san-pham/{targetId}";
                    AddActionIfValid(actions, isAdmin: true, new AiUiActionDto
                    {
                        Type = "prefill_draft",
                        Route = route,
                        TargetType = "admin_product_status_draft",
                        Label = "Chọn sẵn Trạng thái sản phẩm",
                        Summary = $"Đã chọn sẵn trạng thái '{trangThai}'. Admin kiểm tra và bấm Cập nhật trạng thái.",
                        Payload = new Dictionary<string, object?> { ["trangThaiMoi"] = trangThai.Trim() },
                    });
                    return new { ok = true, route, draftOnly = true };
                }

                case "them_bien_the":
                case "sua_bien_the":
                {
                    if (targetId == Guid.Empty) return new { ok = false, message = "Thiếu target_id sản phẩm." };
                    bool laSua = loaiForm == "sua_bien_the";
                    if (laSua && bienTheId == Guid.Empty) return new { ok = false, message = "Thiếu bien_the_id để sửa biến thể." };

                    Guid? kichCoId = await ResolveAdminKichCoIdAsync(GetString(args, "kich_co"), ct);
                    Guid? mauSacId = await ResolveAdminMauSacIdAsync(GetString(args, "mau_sac"), ct);

                    var payload = new Dictionary<string, object?>
                    {
                        ["bienTheId"] = bienTheId == Guid.Empty ? null : bienTheId.ToString(),
                        ["kichCoId"] = kichCoId?.ToString(),
                        ["mauSacId"] = mauSacId?.ToString(),
                        ["sku"] = GetString(args, "sku"),
                        ["giaBan"] = GetDecimal(args, "gia_ban")?.ToString(CultureInfo.InvariantCulture),
                        ["giaNiemYet"] = GetDecimal(args, "gia_niem_yet")?.ToString(CultureInfo.InvariantCulture),
                        ["soLuongTon"] = GetInt(args, "so_luong_ton")?.ToString(CultureInfo.InvariantCulture),
                        ["dangBan"] = GetBool(args, "dang_ban"),
                    };

                    string route = $"/admin-preview/san-pham/{targetId}";
                    AddActionIfValid(actions, isAdmin: true, new AiUiActionDto
                    {
                        Type = "prefill_draft",
                        Route = route,
                        TargetType = laSua ? "admin_variant_edit_draft" : "admin_variant_create_draft",
                        Label = laSua ? "Mở bản nháp Sửa biến thể" : "Mở bản nháp Thêm biến thể",
                        Summary = "FS đã mở form biến thể và điền sẵn dữ liệu nháp. Admin tự bấm Lưu.",
                        Payload = payload,
                    });
                    return new { ok = true, route, draftOnly = true };
                }

                case "tao_danh_muc":
                case "sua_danh_muc":
                case "tao_thuong_hieu":
                case "sua_thuong_hieu":
                case "tao_kich_co":
                case "sua_kich_co":
                case "tao_mau_sac":
                case "sua_mau_sac":
                {
                    bool laSua = loaiForm.StartsWith("sua_", StringComparison.Ordinal);
                    if (laSua && targetId == Guid.Empty)
                    {
                        return new { ok = false, message = "Thiếu target_id để mở bản nháp chỉnh sửa." };
                    }

                    string loaiSlug = loaiForm.Contains("danh_muc") ? "danh-muc"
                        : loaiForm.Contains("thuong_hieu") ? "thuong-hieu"
                        : loaiForm.Contains("kich_co") ? "kich-co"
                        : "mau-sac";

                    Guid? danhMucChaId = loaiSlug == "danh-muc"
                        ? await ResolveAdminDanhMucIdAsync(GetString(args, "danh_muc"), ct)
                        : null;

                    var payload = new Dictionary<string, object?>
                    {
                        ["loai"] = loaiSlug,
                        ["mode"] = laSua ? "edit" : "create",
                        ["targetId"] = targetId == Guid.Empty ? null : targetId.ToString(),
                        ["ten"] = GetString(args, "ten"),
                        ["danhMucChaId"] = danhMucChaId?.ToString(),
                        ["moTa"] = GetString(args, "mo_ta"),
                        ["ma"] = GetString(args, "ma"),
                        ["tenHienThi"] = GetString(args, "ten_hien_thi"),
                        ["maHex"] = GetString(args, "ma_hex"),
                        ["thuTuHienThi"] = GetInt(args, "thu_tu_hien_thi")?.ToString(CultureInfo.InvariantCulture),
                    };

                    string route = $"/admin-preview/{loaiSlug}";
                    AddActionIfValid(actions, isAdmin: true, new AiUiActionDto
                    {
                        Type = "prefill_draft",
                        Route = route,
                        TargetType = "admin_catalog_draft",
                        Label = laSua ? $"Mở bản nháp Sửa {loaiSlug}" : $"Mở bản nháp Tạo {loaiSlug}",
                        Summary = "FS đã mở form và điền sẵn thông tin nháp. Admin kiểm tra rồi tự bấm Lưu.",
                        Payload = payload,
                    });
                    return new { ok = true, route, draftOnly = true };
                }

                case "giao_dich_kho":
                {
                    Guid effectiveId = bienTheId != Guid.Empty ? bienTheId : targetId;
                    if (effectiveId == Guid.Empty)
                    {
                        return new { ok = false, message = "Thiếu bien_the_id để mở phiếu giao dịch kho." };
                    }

                    string loaiGd = (GetString(args, "loai_giao_dich_kho") ?? "nhap").Trim().ToLowerInvariant();
                    if (loaiGd is not ("nhap" or "xuat" or "dieu_chinh")) loaiGd = "nhap";

                    var payload = new Dictionary<string, object?>
                    {
                        ["loaiGiaoDich"] = loaiGd,
                        ["soLuong"] = GetInt(args, "so_luong")?.ToString(CultureInfo.InvariantCulture) ?? "",
                        ["ghiChu"] = GetString(args, "ghi_chu") ?? "",
                    };

                    string route = $"/admin-preview/ton-kho/{effectiveId}";
                    AddActionIfValid(actions, isAdmin: true, new AiUiActionDto
                    {
                        Type = "prefill_draft",
                        Route = route,
                        TargetType = "admin_inventory_tx_draft",
                        Label = "Mở bản nháp Giao dịch kho",
                        Summary = "FS đã mở hộp thoại giao dịch kho và điền sẵn số lượng nháp. Admin tự bấm Xác nhận giao dịch.",
                        Payload = payload,
                    });
                    return new { ok = true, route, draftOnly = true };
                }

                case "xu_ly_don_hang":
                {
                    if (targetId == Guid.Empty)
                    {
                        return new { ok = false, message = "Thiếu target_id đơn hàng." };
                    }

                    string? loaiHanhDong = GetString(args, "loai_hanh_dong_don")?.Trim().ToLowerInvariant();
                    if (string.IsNullOrWhiteSpace(loaiHanhDong))
                    {
                        return new { ok = false, message = "Thiếu loai_hanh_dong_don." };
                    }

                    var payload = new Dictionary<string, object?>
                    {
                        ["loaiHanhDong"] = loaiHanhDong,
                        ["ghiChu"] = GetString(args, "ghi_chu") ?? "",
                        ["lyDoHuy"] = GetString(args, "ly_do_huy") ?? "",
                        ["donViVanChuyen"] = GetString(args, "don_vi_van_chuyen") ?? "",
                        ["maVanDon"] = GetString(args, "ma_van_don") ?? "",
                        ["daThuDuTien"] = GetBool(args, "da_thu_du_tien") ?? false,
                        ["maGiaoDichNganHang"] = GetString(args, "ma_giao_dich_ngan_hang") ?? "",
                    };

                    string route = $"/admin-preview/don-hang/{targetId}";
                    AddActionIfValid(actions, isAdmin: true, new AiUiActionDto
                    {
                        Type = "prefill_draft",
                        Route = route,
                        TargetType = "admin_order_action_draft",
                        Label = $"Mở bản nháp xử lý đơn ({loaiHanhDong})",
                        Summary = "FS đã mở hộp thoại xử lý đơn và điền sẵn bản nháp. Admin kiểm tra rồi tự bấm Xác nhận.",
                        Payload = payload,
                    });
                    return new { ok = true, route, draftOnly = true };
                }

                default:
                    return new { ok = false, message = "Loại form bản nháp quản trị không hợp lệ." };
            }
        }

        // =====================================================
        // HELPERS & SECURITY VALIDATION
        // =====================================================

        private void AddActionIfValid(List<AiUiActionDto> actions, bool isAdmin, AiUiActionDto action)
        {
            if (string.IsNullOrWhiteSpace(action.Route)) return;

            string routeOnly = action.Route.Split('?', '#')[0];
            bool valid = isAdmin
                ? AdminAllowedRouteRegex.IsMatch(routeOnly)
                : StorefrontAllowedRouteRegex.IsMatch(routeOnly);

            if (!valid)
            {
                _logger.LogWarning("Tu choi route khong hop le tu AI: {Route} (isAdmin={IsAdmin})", action.Route, isAdmin);
                return;
            }

            actions.Add(action);
        }

        private async Task<SanPhamCongKhaiResponseDto?> ResolvePublicProductAsync(string? slugOrName, CancellationToken ct)
        {
            if (string.IsNullOrWhiteSpace(slugOrName)) return null;
            string term = slugOrName.Trim();

            var detail = await _sanPhamService.LayChiTietCongKhaiAsync(term, ct);
            if (detail != null)
            {
                return new SanPhamCongKhaiResponseDto
                {
                    Id = detail.Id,
                    Ten = detail.Ten,
                    Slug = detail.Slug,
                };
            }

            var search = await _sanPhamService.LayDanhSachCongKhaiAsync(
                new SanPhamQueryDto { TuKhoa = term, Trang = 1, KichThuocTrang = 5 },
                ct);
            return search.Items.FirstOrDefault();
        }

        private static Guid? ResolveCatalogId(List<AiCatalogRefItemDto> list, string? value)
        {
            if (string.IsNullOrWhiteSpace(value)) return null;
            string v = value.Trim();
            if (Guid.TryParse(v, out Guid parsed)) return parsed;

            var exact = list.FirstOrDefault(x =>
                string.Equals(x.Ten, v, StringComparison.OrdinalIgnoreCase) ||
                string.Equals(x.Slug, v, StringComparison.OrdinalIgnoreCase) ||
                string.Equals(x.Ma, v, StringComparison.OrdinalIgnoreCase));
            if (exact != null) return exact.Id;

            var partial = list.FirstOrDefault(x =>
                x.Ten.Contains(v, StringComparison.OrdinalIgnoreCase) ||
                (!string.IsNullOrEmpty(x.Slug) && x.Slug.Contains(v, StringComparison.OrdinalIgnoreCase)));
            return partial?.Id;
        }

        private async Task<Guid?> ResolveAdminDanhMucIdAsync(string? value, CancellationToken ct)
        {
            if (string.IsNullOrWhiteSpace(value)) return null;
            if (Guid.TryParse(value.Trim(), out Guid parsed)) return parsed;
            var ds = await _danhMucService.LayDanhSachAsync(false, ct);
            string v = value.Trim();
            return ds.FirstOrDefault(x => x.Ten.Equals(v, StringComparison.OrdinalIgnoreCase))?.Id
                   ?? ds.FirstOrDefault(x => x.Ten.Contains(v, StringComparison.OrdinalIgnoreCase))?.Id;
        }

        private async Task<Guid?> ResolveAdminThuongHieuIdAsync(string? value, CancellationToken ct)
        {
            if (string.IsNullOrWhiteSpace(value)) return null;
            if (Guid.TryParse(value.Trim(), out Guid parsed)) return parsed;
            var ds = await _thuongHieuService.LayDanhSachAsync(false, ct);
            string v = value.Trim();
            return ds.FirstOrDefault(x => x.Ten.Equals(v, StringComparison.OrdinalIgnoreCase))?.Id
                   ?? ds.FirstOrDefault(x => x.Ten.Contains(v, StringComparison.OrdinalIgnoreCase))?.Id;
        }

        private async Task<Guid?> ResolveAdminKichCoIdAsync(string? value, CancellationToken ct)
        {
            if (string.IsNullOrWhiteSpace(value)) return null;
            if (Guid.TryParse(value.Trim(), out Guid parsed)) return parsed;
            var ds = await _kichCoService.LayDanhSachAsync(false, ct);
            string v = value.Trim();
            return ds.FirstOrDefault(x =>
                       x.Ma.Equals(v, StringComparison.OrdinalIgnoreCase) ||
                       x.TenHienThi.Equals(v, StringComparison.OrdinalIgnoreCase))?.Id
                   ?? ds.FirstOrDefault(x => x.TenHienThi.Contains(v, StringComparison.OrdinalIgnoreCase))?.Id;
        }

        private async Task<Guid?> ResolveAdminMauSacIdAsync(string? value, CancellationToken ct)
        {
            if (string.IsNullOrWhiteSpace(value)) return null;
            if (Guid.TryParse(value.Trim(), out Guid parsed)) return parsed;
            var ds = await _mauSacService.LayDanhSachAsync(false, ct);
            string v = value.Trim();
            return ds.FirstOrDefault(x => x.Ten.Equals(v, StringComparison.OrdinalIgnoreCase))?.Id
                   ?? ds.FirstOrDefault(x => x.Ten.Contains(v, StringComparison.OrdinalIgnoreCase))?.Id;
        }

        private static string? GetString(JsonElement args, string key)
        {
            if (args.ValueKind != JsonValueKind.Object || !args.TryGetProperty(key, out JsonElement el))
                return null;
            return el.ValueKind switch
            {
                JsonValueKind.String => el.GetString(),
                JsonValueKind.Number => el.GetRawText(),
                JsonValueKind.True => "true",
                JsonValueKind.False => "false",
                _ => null,
            };
        }

        private static int? GetInt(JsonElement args, string key)
        {
            if (args.ValueKind != JsonValueKind.Object || !args.TryGetProperty(key, out JsonElement el))
                return null;
            if (el.ValueKind == JsonValueKind.Number && el.TryGetInt32(out int n)) return n;
            if (el.ValueKind == JsonValueKind.Number && el.TryGetDouble(out double d)) return (int)Math.Round(d);
            if (el.ValueKind == JsonValueKind.String && int.TryParse(el.GetString(), NumberStyles.Integer, CultureInfo.InvariantCulture, out int s))
                return s;
            return null;
        }

        private static decimal? GetDecimal(JsonElement args, string key)
        {
            if (args.ValueKind != JsonValueKind.Object || !args.TryGetProperty(key, out JsonElement el))
                return null;
            if (el.ValueKind == JsonValueKind.Number && el.TryGetDecimal(out decimal n)) return n;
            if (el.ValueKind == JsonValueKind.String && decimal.TryParse(el.GetString(), NumberStyles.Any, CultureInfo.InvariantCulture, out decimal s))
                return s;
            return null;
        }

        private static bool? GetBool(JsonElement args, string key)
        {
            if (args.ValueKind != JsonValueKind.Object || !args.TryGetProperty(key, out JsonElement el))
                return null;
            if (el.ValueKind == JsonValueKind.True) return true;
            if (el.ValueKind == JsonValueKind.False) return false;
            if (el.ValueKind == JsonValueKind.String && bool.TryParse(el.GetString(), out bool b)) return b;
            return null;
        }

        private static string TruncateForLog(string text)
        {
            if (string.IsNullOrEmpty(text)) return string.Empty;
            return text.Length <= 400 ? text : text[..400];
        }

        private sealed class AgentExecutionState
        {
            public bool UsedCachedPopularData { get; set; }
        }
    }
}
