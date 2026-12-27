using System.Collections.Concurrent;
using FashionStore.API.Configurations;
using FashionStore.API.DTOs.AiAgent;
using FashionStore.API.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

namespace FashionStore.API.Controllers
{
    [ApiController]
    [Route("api/v1/ai-agent")]
    public class AiAgentController : ApiControllerBase
    {
        private static readonly ConcurrentDictionary<string, RateBucket> RateBuckets = new();

        private readonly IAiAgentService _aiAgentService;
        private readonly AiAgentOptions _options;

        public AiAgentController(
            IAiAgentService aiAgentService,
            IOptions<AiAgentOptions> options)
        {
            _aiAgentService = aiAgentService;
            _options = options.Value;
        }

        // POST: api/v1/ai-agent/storefront/chat
        [HttpPost("storefront/chat")]
        [AllowAnonymous]
        public Task<IActionResult> ChatStorefront(
            [FromBody] AiChatRequestDto request,
            CancellationToken cancellationToken)
        {
            Guid? khachHangId = null;
            if (User.Identity?.IsAuthenticated == true &&
                User.IsInRole("khach_hang") &&
                TryLayNguoiDungId(out Guid parsedId))
            {
                khachHangId = parsedId;
            }

            string rateKey = khachHangId.HasValue
                ? $"sf:u:{khachHangId.Value}"
                : $"sf:ip:{HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown"}";

            if (!KiemTraGioiHanTanSuat(rateKey))
            {
                return Task.FromResult<IActionResult>(StatusCode(429, new
                {
                    success = false,
                    message = "Bạn gửi tin nhắn hơi nhanh, vui lòng đợi một lát rồi thử lại nhé.",
                }));
            }

            return ThucThiSuccessAsync(async () =>
            {
                AiChatResponseDto ketQua = await _aiAgentService.ChatStorefrontAsync(
                    request, khachHangId, cancellationToken);

                return Ok(new
                {
                    success = true,
                    data = ketQua,
                });
            });
        }

        // POST: api/v1/ai-agent/admin/chat
        [HttpPost("admin/chat")]
        [Authorize(Roles = "quan_tri_vien")]
        public Task<IActionResult> ChatAdmin(
            [FromBody] AiChatRequestDto request,
            CancellationToken cancellationToken)
        {
            if (!TryLayNguoiDungId(out Guid adminId))
            {
                return Task.FromResult<IActionResult>(Unauthorized(new
                {
                    success = false,
                    message = "Không xác định được tài khoản quản trị viên.",
                }));
            }

            if (!KiemTraGioiHanTanSuat($"adm:u:{adminId}"))
            {
                return Task.FromResult<IActionResult>(StatusCode(429, new
                {
                    success = false,
                    message = "Bạn gửi yêu cầu quá nhanh, vui lòng đợi một lát rồi thử lại.",
                }));
            }

            return ThucThiSuccessAsync(async () =>
            {
                AiChatResponseDto ketQua = await _aiAgentService.ChatAdminAsync(
                    request, adminId, cancellationToken);

                return Ok(new
                {
                    success = true,
                    data = ketQua,
                });
            });
        }

        private bool KiemTraGioiHanTanSuat(string key)
        {
            int limit = Math.Clamp(_options.RateLimitPerMinute, 5, 120);
            DateTimeOffset now = DateTimeOffset.UtcNow;

            RateBucket bucket = RateBuckets.GetOrAdd(key, _ => new RateBucket());
            lock (bucket)
            {
                while (bucket.Timestamps.Count > 0 && (now - bucket.Timestamps.Peek()).TotalSeconds >= 60)
                {
                    bucket.Timestamps.Dequeue();
                }

                if (bucket.Timestamps.Count >= limit)
                {
                    return false;
                }

                bucket.Timestamps.Enqueue(now);
                return true;
            }
        }

        private sealed class RateBucket
        {
            public Queue<DateTimeOffset> Timestamps { get; } = new();
        }
    }
}
