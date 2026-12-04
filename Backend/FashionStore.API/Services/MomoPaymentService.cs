using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Serialization;
using FashionStore.API.Configurations;
using FashionStore.API.Data;
using FashionStore.API.DTOs.Payments;
using FashionStore.API.Interfaces;
using FashionStore.API.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace FashionStore.API.Services
{
    public class MomoPaymentService : IMomoPaymentService
    {
        private static readonly JsonSerializerOptions JsonOptions = new()
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
            PropertyNameCaseInsensitive = true,
            Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
            NumberHandling = JsonNumberHandling.AllowReadingFromString
        };

        private readonly AppDbContext _context;
        private readonly MomoOptions _momoOptions;
        private readonly HttpClient _httpClient;
        private readonly ILogger<MomoPaymentService> _logger;

        public MomoPaymentService(
            AppDbContext context,
            IOptions<MomoOptions> momoOptions,
            HttpClient httpClient,
            ILogger<MomoPaymentService> logger)
        {
            _context = context;
            _momoOptions = momoOptions.Value;
            _httpClient = httpClient;
            _logger = logger;
        }

        public async Task<TaoLienKetMomoResponseDto> TaoLienKetThanhToanAsync(
            Guid nguoiDungId,
            Guid donHangId,
            CancellationToken cancellationToken,
            string? redirectUrlOverride = null,
            string? ipnUrlOverride = null)
        {
            if (nguoiDungId == Guid.Empty)
            {
                throw new ThanhToanServiceException(401, "Thông tin người dùng không hợp lệ.");
            }

            if (donHangId == Guid.Empty)
            {
                throw new ThanhToanServiceException(400, "Mã đơn hàng không hợp lệ.");
            }

            MomoOptions cauHinh = DocCauHinhMomo();

            string effectiveRedirectUrl = string.IsNullOrWhiteSpace(redirectUrlOverride)
                ? cauHinh.RedirectUrl
                : redirectUrlOverride.Trim();

            string effectiveIpnUrl = string.IsNullOrWhiteSpace(ipnUrlOverride)
                ? cauHinh.IpnUrl
                : ipnUrlOverride.Trim();

            var donHangDoc = await _context.DonHangs
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Id == donHangId, cancellationToken);

            KiemTraDonHangCoTheThanhToan(donHangDoc, nguoiDungId);

            long soTien = Convert.ToInt64(
                decimal.Round(donHangDoc!.TongThanhToan, 0, MidpointRounding.AwayFromZero)
            );

            if (soTien < 1000 || soTien > 50000000)
            {
                throw new ThanhToanServiceException(
                    400,
                    "Số tiền thanh toán qua cổng MoMo phải từ 1.000 đ đến 50.000.000 đ."
                );
            }

            var thanhToanHienTai = await _context.ThanhToans
                .AsNoTracking()
                .Where(x => x.DonHangId == donHangId)
                .OrderByDescending(x => x.NgayTao)
                .FirstOrDefaultAsync(cancellationToken);

            if (thanhToanHienTai?.TrangThai == "thanh_cong")
            {
                throw new ThanhToanServiceException(409, "Đơn hàng này đã có giao dịch thanh toán thành công.");
            }

            string orderIdMomo = $"{donHangDoc.MaDonHang}-{DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()}";
            string requestIdMomo = Guid.NewGuid().ToString("N");
            string orderInfo = $"Thanh toan don hang {donHangDoc.MaDonHang}";
            string extraData = string.Empty;
            string soTienChuoi = soTien.ToString(CultureInfo.InvariantCulture);

            string rawSignature =
                $"accessKey={cauHinh.AccessKey}" +
                $"&amount={soTienChuoi}" +
                $"&extraData={extraData}" +
                $"&ipnUrl={effectiveIpnUrl}" +
                $"&orderId={orderIdMomo}" +
                $"&orderInfo={orderInfo}" +
                $"&partnerCode={cauHinh.PartnerCode}" +
                $"&redirectUrl={effectiveRedirectUrl}" +
                $"&requestId={requestIdMomo}" +
                $"&requestType={cauHinh.RequestType}";

            string signature = TaoChuKyHmacSha256(rawSignature, cauHinh.SecretKey);

            var momoPayload = new
            {
                partnerCode = cauHinh.PartnerCode,
                partnerName = "FashionStore",
                storeId = "FashionStore",
                requestId = requestIdMomo,
                amount = soTien,
                orderId = orderIdMomo,
                orderInfo,
                redirectUrl = effectiveRedirectUrl,
                ipnUrl = effectiveIpnUrl,
                lang = "vi",
                requestType = cauHinh.RequestType,
                autoCapture = true,
                extraData,
                signature
            };

            string responseBody;
            System.Net.HttpStatusCode httpStatusCode;
            bool isHttpSuccess;

            try
            {
                using var content = new StringContent(
                    JsonSerializer.Serialize(momoPayload, JsonOptions),
                    Encoding.UTF8,
                    "application/json"
                );

                using var httpResponse = await _httpClient.PostAsync(
                    cauHinh.ApiEndpoint,
                    content,
                    cancellationToken
                );

                httpStatusCode = httpResponse.StatusCode;
                isHttpSuccess = httpResponse.IsSuccessStatusCode;
                responseBody = await httpResponse.Content.ReadAsStringAsync(cancellationToken);
            }
            catch (HttpRequestException ex)
            {
                _logger.LogError(
                    ex,
                    "Lỗi mạng khi kết nối cổng MoMo cho đơn {MaDonHang} tới {Endpoint}",
                    donHangDoc.MaDonHang,
                    cauHinh.ApiEndpoint
                );

                throw new ThanhToanServiceException(
                    502,
                    $"Không thể kết nối đến cổng thanh toán MoMo ({ex.Message})."
                );
            }
            catch (TaskCanceledException ex) when (!cancellationToken.IsCancellationRequested)
            {
                _logger.LogError(
                    ex,
                    "Quá thời gian chờ khi kết nối cổng MoMo cho đơn {MaDonHang}",
                    donHangDoc.MaDonHang
                );

                throw new ThanhToanServiceException(
                    502,
                    "Kết nối đến cổng thanh toán MoMo bị quá thời gian chờ. Vui lòng thử lại."
                );
            }

            MomoCreateApiResponse? momoResponse = null;
            if (!string.IsNullOrWhiteSpace(responseBody))
            {
                try
                {
                    momoResponse = JsonSerializer.Deserialize<MomoCreateApiResponse>(responseBody, JsonOptions);
                }
                catch (JsonException ex)
                {
                    _logger.LogError(ex, "Không thể phân tích phản hồi từ MoMo: {Body}", responseBody);
                }
            }

            if (!isHttpSuccess ||
                momoResponse == null ||
                momoResponse.ResultCode != 0 ||
                string.IsNullOrWhiteSpace(momoResponse.PayUrl))
            {
                _logger.LogWarning(
                    "Tạo liên kết thanh toán MoMo thất bại cho đơn {MaDonHang}. HTTP {Status}. ResultCode {ResultCode}. Message {Message}. Body {Body}",
                    donHangDoc.MaDonHang,
                    (int)httpStatusCode,
                    momoResponse?.ResultCode,
                    momoResponse?.Message,
                    responseBody
                );

                string chiTietLoi = XayDungThongBaoLoiMomo(
                    httpStatusCode,
                    momoResponse,
                    responseBody
                );

                throw new ThanhToanServiceException(
                    502,
                    $"Không thể khởi tạo thanh toán MoMo: {chiTietLoi}"
                );
            }

            await using var transaction =
                await _context.Database.BeginTransactionAsync(cancellationToken);

            try
            {
                var donHang = (await _context.DonHangs
                    .FromSqlInterpolated(
                        $"SELECT * FROM public.don_hang WHERE id = {donHangId} FOR UPDATE"
                    )
                    .ToListAsync(cancellationToken))
                    .FirstOrDefault();

                KiemTraDonHangCoTheThanhToan(donHang, nguoiDungId);

                var thanhToan = await _context.ThanhToans
                    .Where(x => x.DonHangId == donHangId)
                    .OrderByDescending(x => x.NgayTao)
                    .FirstOrDefaultAsync(cancellationToken);

                if (thanhToan?.TrangThai == "thanh_cong")
                {
                    throw new ThanhToanServiceException(409, "Đơn hàng này đã có giao dịch thanh toán thành công.");
                }

                DateTimeOffset hienTai = DateTimeOffset.UtcNow;

                if (thanhToan == null)
                {
                    thanhToan = new ThanhToan
                    {
                        Id = Guid.NewGuid(),
                        DonHangId = donHang!.Id,
                        CongThanhToan = "momo",
                        PhuongThuc = "momo",
                        SoTien = donHang.TongThanhToan,
                        TienTe = "VND",
                        TrangThai = "cho_thanh_toan",
                        KhoaIdempotent = orderIdMomo,
                        NgayTao = hienTai,
                        NgayCapNhat = hienTai
                    };
                    _context.ThanhToans.Add(thanhToan);
                }
                else
                {
                    thanhToan.CongThanhToan = "momo";
                    thanhToan.PhuongThuc = "momo";
                    thanhToan.SoTien = donHang!.TongThanhToan;
                    thanhToan.TrangThai = "cho_thanh_toan";
                    thanhToan.MaGiaoDichNhaCungCap = null;
                    thanhToan.KhoaIdempotent = orderIdMomo;
                    thanhToan.ThoiDiemThanhToan = null;
                    thanhToan.NgayCapNhat = hienTai;
                }

                if (donHang.TrangThaiThanhToan == "that_bai")
                {
                    donHang.TrangThaiThanhToan = "cho_thanh_toan";
                    donHang.NgayCapNhat = hienTai;
                }

                await _context.SaveChangesAsync(cancellationToken);
                await transaction.CommitAsync(cancellationToken);

                return new TaoLienKetMomoResponseDto
                {
                    DonHangId = donHang.Id,
                    MaDonHang = donHang.MaDonHang,
                    PayUrl = momoResponse.PayUrl,
                    QrCodeUrl = momoResponse.QrCodeUrl,
                    Deeplink = momoResponse.Deeplink,
                    OrderIdMomo = orderIdMomo,
                    RequestIdMomo = requestIdMomo,
                    SoTien = soTien
                };
            }
            catch
            {
                await transaction.RollbackAsync(CancellationToken.None);
                throw;
            }
        }

        public async Task<XacNhanMomoResponseDto> XacNhanReturnAsync(
            Guid nguoiDungId,
            MomoReturnRequestDto request,
            CancellationToken cancellationToken)
        {
            if (nguoiDungId == Guid.Empty)
            {
                throw new ThanhToanServiceException(401, "Thông tin người dùng không hợp lệ.");
            }

            return await XuLyKetQuaMomoInternalAsync(
                request.PartnerCode,
                request.OrderId,
                request.RequestId,
                request.Amount,
                request.OrderInfo,
                request.OrderType,
                request.TransId,
                request.ResultCode,
                request.Message,
                request.PayType,
                request.ResponseTime,
                request.ExtraData,
                request.Signature,
                nguoiDungId,
                cancellationToken
            );
        }

        public async Task XuLyIpnAsync(
            MomoIpnRequestDto request,
            CancellationToken cancellationToken)
        {
            await XuLyKetQuaMomoInternalAsync(
                request.PartnerCode,
                request.OrderId,
                request.RequestId,
                request.Amount,
                request.OrderInfo,
                request.OrderType,
                request.TransId,
                request.ResultCode,
                request.Message,
                request.PayType,
                request.ResponseTime,
                request.ExtraData,
                request.Signature,
                null,
                cancellationToken
            );
        }

        private async Task<XacNhanMomoResponseDto> XuLyKetQuaMomoInternalAsync(
            string partnerCode,
            string orderId,
            string requestId,
            long amount,
            string orderInfo,
            string orderType,
            long transId,
            int resultCode,
            string message,
            string payType,
            long responseTime,
            string extraData,
            string signature,
            Guid? expectedNguoiDungId,
            CancellationToken cancellationToken)
        {
            MomoOptions cauHinh = DocCauHinhMomo();

            if (!string.Equals(partnerCode?.Trim(), cauHinh.PartnerCode, StringComparison.Ordinal))
            {
                throw new ThanhToanServiceException(400, "PartnerCode MoMo không hợp lệ.");
            }

            if (string.IsNullOrWhiteSpace(orderId) || string.IsNullOrWhiteSpace(signature))
            {
                throw new ThanhToanServiceException(400, "Thiếu thông tin xác thực giao dịch MoMo.");
            }

            string rawSignature =
                $"accessKey={cauHinh.AccessKey}" +
                $"&amount={amount.ToString(CultureInfo.InvariantCulture)}" +
                $"&extraData={extraData ?? string.Empty}" +
                $"&message={message ?? string.Empty}" +
                $"&orderId={orderId}" +
                $"&orderInfo={orderInfo ?? string.Empty}" +
                $"&orderType={orderType ?? string.Empty}" +
                $"&partnerCode={partnerCode?.Trim()}" +
                $"&payType={payType ?? string.Empty}" +
                $"&requestId={requestId}" +
                $"&responseTime={responseTime.ToString(CultureInfo.InvariantCulture)}" +
                $"&resultCode={resultCode.ToString(CultureInfo.InvariantCulture)}" +
                $"&transId={transId.ToString(CultureInfo.InvariantCulture)}";

            if (!KiemTraChuKy(rawSignature, signature, cauHinh.SecretKey))
            {
                _logger.LogWarning("Chữ ký callback MoMo không hợp lệ cho OrderId {OrderId}", orderId);
                throw new ThanhToanServiceException(400, "Chữ ký giao dịch MoMo không hợp lệ.");
            }

            Guid? donHangId = await _context.ThanhToans
                .Where(x => x.KhoaIdempotent == orderId)
                .Select(x => (Guid?)x.DonHangId)
                .FirstOrDefaultAsync(cancellationToken);

            if (!donHangId.HasValue)
            {
                int dashIndex = orderId.LastIndexOf('-');
                string maDonHang = dashIndex > 0 ? orderId[..dashIndex] : orderId;

                donHangId = await _context.DonHangs
                    .Where(x => x.MaDonHang == maDonHang)
                    .Select(x => (Guid?)x.Id)
                    .FirstOrDefaultAsync(cancellationToken);
            }

            if (!donHangId.HasValue)
            {
                throw new ThanhToanServiceException(404, "Không tìm thấy đơn hàng tương ứng với giao dịch MoMo.");
            }

            await using var transaction =
                await _context.Database.BeginTransactionAsync(cancellationToken);

            try
            {
                var donHang = (await _context.DonHangs
                    .FromSqlInterpolated(
                        $"SELECT * FROM public.don_hang WHERE id = {donHangId.Value} FOR UPDATE"
                    )
                    .ToListAsync(cancellationToken))
                    .FirstOrDefault();

                if (donHang == null)
                {
                    throw new ThanhToanServiceException(404, "Không tìm thấy đơn hàng.");
                }

                if (expectedNguoiDungId.HasValue && donHang.NguoiDungId != expectedNguoiDungId.Value)
                {
                    throw new ThanhToanServiceException(403, "Bạn không có quyền xác nhận đơn hàng này.");
                }

                long expectedAmount = Convert.ToInt64(
                    decimal.Round(donHang.TongThanhToan, 0, MidpointRounding.AwayFromZero)
                );

                if (amount != expectedAmount)
                {
                    throw new ThanhToanServiceException(
                        400,
                        "Số tiền giao dịch MoMo không khớp với giá trị đơn hàng."
                    );
                }

                var thanhToan = await _context.ThanhToans
                    .Where(x => x.DonHangId == donHang.Id)
                    .OrderByDescending(x => x.KhoaIdempotent == orderId)
                    .ThenByDescending(x => x.NgayTao)
                    .FirstOrDefaultAsync(cancellationToken);

                if (donHang.TrangThaiThanhToan == "da_thanh_toan" || thanhToan?.TrangThai == "thanh_cong")
                {
                    await transaction.CommitAsync(cancellationToken);
                    return new XacNhanMomoResponseDto
                    {
                        DonHangId = donHang.Id,
                        MaDonHang = donHang.MaDonHang,
                        ThanhCong = true,
                        TrangThaiThanhToan = donHang.TrangThaiThanhToan,
                        TrangThaiGiaoDich = thanhToan?.TrangThai ?? "thanh_cong",
                        ResultCode = resultCode,
                        ThongBao = "Đơn hàng đã được thanh toán thành công qua MoMo.",
                        MaGiaoDichMomo = thanhToan?.MaGiaoDichNhaCungCap ?? (transId > 0 ? transId.ToString() : null),
                        SoTien = donHang.TongThanhToan
                    };
                }

                DateTimeOffset hienTai = DateTimeOffset.UtcNow;
                string? transIdStr = transId > 0 ? transId.ToString() : null;

                if (resultCode == 0)
                {
                    if (donHang.TrangThai == "da_huy")
                    {
                        throw new ThanhToanServiceException(
                            409,
                            "Đơn hàng đã bị hủy trước khi hoàn tất thanh toán."
                        );
                    }

                    if (thanhToan == null)
                    {
                        thanhToan = new ThanhToan
                        {
                            Id = Guid.NewGuid(),
                            DonHangId = donHang.Id,
                            CongThanhToan = "momo",
                            PhuongThuc = "momo",
                            SoTien = donHang.TongThanhToan,
                            TienTe = "VND",
                            TrangThai = "thanh_cong",
                            MaGiaoDichNhaCungCap = transIdStr,
                            KhoaIdempotent = orderId,
                            ThoiDiemThanhToan = hienTai,
                            NgayTao = hienTai,
                            NgayCapNhat = hienTai
                        };
                        _context.ThanhToans.Add(thanhToan);
                    }
                    else
                    {
                        thanhToan.CongThanhToan = "momo";
                        thanhToan.PhuongThuc = "momo";
                        thanhToan.TrangThai = "thanh_cong";
                        thanhToan.MaGiaoDichNhaCungCap = transIdStr;
                        thanhToan.ThoiDiemThanhToan = hienTai;
                        thanhToan.NgayCapNhat = hienTai;
                    }

                    donHang.TrangThaiThanhToan = "da_thanh_toan";
                    donHang.NgayCapNhat = hienTai;

                    await _context.SaveChangesAsync(cancellationToken);
                    await transaction.CommitAsync(cancellationToken);

                    return new XacNhanMomoResponseDto
                    {
                        DonHangId = donHang.Id,
                        MaDonHang = donHang.MaDonHang,
                        ThanhCong = true,
                        TrangThaiThanhToan = donHang.TrangThaiThanhToan,
                        TrangThaiGiaoDich = thanhToan.TrangThai,
                        ResultCode = resultCode,
                        ThongBao = "Thanh toán qua MoMo thành công.",
                        MaGiaoDichMomo = transIdStr,
                        SoTien = donHang.TongThanhToan
                    };
                }

                // Giao dịch không thành công hoặc khách hàng hủy trên cổng MoMo
                if (thanhToan != null && thanhToan.KhoaIdempotent == orderId)
                {
                    thanhToan.TrangThai = "that_bai";
                    thanhToan.MaGiaoDichNhaCungCap = transIdStr;
                    thanhToan.NgayCapNhat = hienTai;
                    donHang.TrangThaiThanhToan = "that_bai";
                    donHang.NgayCapNhat = hienTai;

                    await _context.SaveChangesAsync(cancellationToken);
                }

                await transaction.CommitAsync(cancellationToken);

                return new XacNhanMomoResponseDto
                {
                    DonHangId = donHang.Id,
                    MaDonHang = donHang.MaDonHang,
                    ThanhCong = false,
                    TrangThaiThanhToan = donHang.TrangThaiThanhToan,
                    TrangThaiGiaoDich = thanhToan?.TrangThai ?? "that_bai",
                    ResultCode = resultCode,
                    ThongBao = string.IsNullOrWhiteSpace(message)
                        ? "Thanh toán qua MoMo chưa hoàn tất."
                        : message,
                    MaGiaoDichMomo = transIdStr,
                    SoTien = donHang.TongThanhToan
                };
            }
            catch
            {
                await transaction.RollbackAsync(CancellationToken.None);
                throw;
            }
        }

        private MomoOptions DocCauHinhMomo()
        {
            string partnerCode = _momoOptions.PartnerCode?.Trim() ?? string.Empty;
            string accessKey = _momoOptions.AccessKey?.Trim() ?? string.Empty;
            string secretKey = _momoOptions.SecretKey?.Trim() ?? string.Empty;
            string apiEndpoint = _momoOptions.ApiEndpoint?.Trim() ?? string.Empty;
            string queryEndpoint = _momoOptions.QueryEndpoint?.Trim() ?? string.Empty;
            string redirectUrl = _momoOptions.RedirectUrl?.Trim() ?? string.Empty;
            string ipnUrl = _momoOptions.IpnUrl?.Trim() ?? string.Empty;
            string requestType = string.IsNullOrWhiteSpace(_momoOptions.RequestType)
                ? "captureWallet"
                : _momoOptions.RequestType.Trim();

            if (string.IsNullOrWhiteSpace(partnerCode) ||
                string.IsNullOrWhiteSpace(accessKey) ||
                string.IsNullOrWhiteSpace(secretKey) ||
                string.IsNullOrWhiteSpace(apiEndpoint) ||
                string.IsNullOrWhiteSpace(redirectUrl) ||
                string.IsNullOrWhiteSpace(ipnUrl))
            {
                throw new ThanhToanServiceException(500, "Cấu hình cổng thanh toán MoMo chưa đầy đủ.");
            }

            return new MomoOptions
            {
                PartnerCode = partnerCode,
                AccessKey = accessKey,
                SecretKey = secretKey,
                ApiEndpoint = apiEndpoint,
                QueryEndpoint = queryEndpoint,
                RedirectUrl = redirectUrl,
                IpnUrl = ipnUrl,
                RequestType = requestType
            };
        }

        private static void KiemTraDonHangCoTheThanhToan(DonHang? donHang, Guid nguoiDungId)
        {
            if (donHang == null)
            {
                throw new ThanhToanServiceException(404, "Không tìm thấy đơn hàng.");
            }

            if (donHang.NguoiDungId != nguoiDungId)
            {
                throw new ThanhToanServiceException(403, "Bạn không có quyền thanh toán đơn hàng này.");
            }

            if (donHang.PhuongThucThanhToan != "cong_thanh_toan")
            {
                throw new ThanhToanServiceException(
                    409,
                    "Đơn hàng này không sử dụng phương thức thanh toán trực tuyến."
                );
            }

            if (donHang.TrangThai == "da_huy" || donHang.TrangThai == "hoan_thanh" || donHang.TrangThai == "da_giao")
            {
                throw new ThanhToanServiceException(
                    409,
                    "Trạng thái đơn hàng hiện tại không thể thực hiện thanh toán."
                );
            }

            if (donHang.TrangThaiThanhToan == "da_thanh_toan")
            {
                throw new ThanhToanServiceException(409, "Đơn hàng này đã được thanh toán thành công.");
            }
        }

        private static string XayDungThongBaoLoiMomo(
            System.Net.HttpStatusCode httpStatusCode,
            MomoCreateApiResponse? momoResponse,
            string? responseBody)
        {
            int statusInt = (int)httpStatusCode;
            string? momoMessage = momoResponse?.Message?.Trim();

            if (!string.IsNullOrWhiteSpace(momoMessage))
            {
                string resultPart = momoResponse?.ResultCode.HasValue == true
                    ? $"resultCode={momoResponse.ResultCode.Value}, "
                    : string.Empty;
                return $"{momoMessage} ({resultPart}HTTP {statusInt})";
            }

            if (momoResponse?.ResultCode.HasValue == true)
            {
                return $"Mã lỗi MoMo {momoResponse.ResultCode.Value} (HTTP {statusInt})";
            }

            if (!string.IsNullOrWhiteSpace(responseBody))
            {
                string compactBody = responseBody
                    .Replace("\r", " ", StringComparison.Ordinal)
                    .Replace("\n", " ", StringComparison.Ordinal)
                    .Trim();

                if (compactBody.Length > 160)
                {
                    compactBody = compactBody[..160] + "...";
                }

                return $"Mã lỗi HTTP {statusInt} ({compactBody})";
            }

            return $"Mã lỗi HTTP {statusInt}";
        }

        private static string TaoChuKyHmacSha256(string rawData, string secretKey)
        {
            byte[] keyBytes = Encoding.UTF8.GetBytes(secretKey);
            byte[] messageBytes = Encoding.UTF8.GetBytes(rawData);

            using var hmac = new HMACSHA256(keyBytes);
            byte[] hashBytes = hmac.ComputeHash(messageBytes);
            return Convert.ToHexString(hashBytes).ToLowerInvariant();
        }

        private static bool KiemTraChuKy(string rawData, string signature, string secretKey)
        {
            string expectedSignature = TaoChuKyHmacSha256(rawData, secretKey);
            byte[] expectedBytes = Encoding.UTF8.GetBytes(expectedSignature);
            byte[] actualBytes = Encoding.UTF8.GetBytes(signature.Trim().ToLowerInvariant());

            return expectedBytes.Length == actualBytes.Length &&
                   CryptographicOperations.FixedTimeEquals(expectedBytes, actualBytes);
        }

        private sealed class MomoCreateApiResponse
        {
            [JsonPropertyName("partnerCode")]
            public string? PartnerCode { get; set; }

            [JsonPropertyName("orderId")]
            public string? OrderId { get; set; }

            [JsonPropertyName("requestId")]
            public string? RequestId { get; set; }

            [JsonPropertyName("amount")]
            public long? Amount { get; set; }

            [JsonPropertyName("resultCode")]
            public int? ResultCode { get; set; }

            [JsonPropertyName("message")]
            public string? Message { get; set; }

            [JsonPropertyName("payUrl")]
            public string? PayUrl { get; set; }

            [JsonPropertyName("qrCodeUrl")]
            public string? QrCodeUrl { get; set; }

            [JsonPropertyName("deeplink")]
            public string? Deeplink { get; set; }
        }
    }
}
