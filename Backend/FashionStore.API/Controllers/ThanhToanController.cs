using FashionStore.API.DTOs.Payments;
using FashionStore.API.Interfaces;
using FashionStore.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers
{
    [ApiController]
    [Route("api/v1/thanh-toan")]
    public class ThanhToanController : ControllerBase
    {
        private readonly IMomoPaymentService _momoPaymentService;
        private readonly IConfiguration _configuration;

        public ThanhToanController(
            IMomoPaymentService momoPaymentService,
            IConfiguration configuration)
        {
            _momoPaymentService = momoPaymentService;
            _configuration = configuration;
        }

        [HttpPost("momo/tao-lien-ket/{donHangId:guid}")]
        [Authorize(Roles = "khach_hang")]
        public async Task<IActionResult> TaoLienKetMomo(
            Guid donHangId,
            CancellationToken cancellationToken)
        {
            string? sub = User.FindFirst("sub")?.Value;
            if (!Guid.TryParse(sub, out Guid nguoiDungId))
            {
                return Unauthorized();
            }

            try
            {
                string? redirectUrlOverride = TaoRedirectUrlTheoOrigin();
                string? ipnUrlOverride = TaoIpnUrlTheoHost();

                var ketQua = await _momoPaymentService.TaoLienKetThanhToanAsync(
                    nguoiDungId,
                    donHangId,
                    cancellationToken,
                    redirectUrlOverride,
                    ipnUrlOverride
                );

                return Ok(ketQua);
            }
            catch (ThanhToanServiceException ex)
            {
                return Problem(
                    statusCode: ex.StatusCode,
                    title: "Không thể tạo liên kết thanh toán MoMo",
                    detail: ex.Message
                );
            }
        }

        private string? TaoRedirectUrlTheoOrigin()
        {
            string? origin = Request.Headers.Origin.FirstOrDefault()?.Trim();
            if (string.IsNullOrWhiteSpace(origin) ||
                !Uri.TryCreate(origin, UriKind.Absolute, out Uri? uri) ||
                (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps))
            {
                return null;
            }

            string[] allowedOrigins = _configuration
                .GetSection("Cors:AllowedOrigins")
                .Get<string[]>() ?? Array.Empty<string>();

            bool duocPhep =
                uri.Host.Equals("localhost", StringComparison.OrdinalIgnoreCase) ||
                uri.Host.Equals("127.0.0.1", StringComparison.OrdinalIgnoreCase) ||
                uri.Host.EndsWith(".pages.dev", StringComparison.OrdinalIgnoreCase) ||
                uri.Host.Equals("pages.dev", StringComparison.OrdinalIgnoreCase) ||
                allowedOrigins.Any(allowed =>
                    string.Equals(
                        allowed.Trim().TrimEnd('/'),
                        origin.TrimEnd('/'),
                        StringComparison.OrdinalIgnoreCase));

            return duocPhep ? $"{origin.TrimEnd('/')}/thanh-toan/momo-return" : null;
        }

        private string? TaoIpnUrlTheoHost()
        {
            if (!Request.Host.HasValue)
            {
                return null;
            }

            string host = Request.Host.Host;
            if (host.Equals("localhost", StringComparison.OrdinalIgnoreCase) ||
                host.Equals("127.0.0.1", StringComparison.OrdinalIgnoreCase))
            {
                return null;
            }

            string forwardedProto = Request.Headers["X-Forwarded-Proto"].FirstOrDefault() ?? string.Empty;
            string scheme = forwardedProto
                .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .FirstOrDefault() ?? "https";

            if (!string.Equals(scheme, Uri.UriSchemeHttp, StringComparison.OrdinalIgnoreCase) &&
                !string.Equals(scheme, Uri.UriSchemeHttps, StringComparison.OrdinalIgnoreCase))
            {
                scheme = Uri.UriSchemeHttps;
            }

            return $"{scheme.ToLowerInvariant()}://{Request.Host}/api/v1/thanh-toan/momo/ipn";
        }

        [HttpPost("momo/xac-nhan-return")]
        [Authorize(Roles = "khach_hang")]
        public async Task<IActionResult> XacNhanReturnMomo(
            [FromBody] MomoReturnRequestDto request,
            CancellationToken cancellationToken)
        {
            string? sub = User.FindFirst("sub")?.Value;
            if (!Guid.TryParse(sub, out Guid nguoiDungId))
            {
                return Unauthorized();
            }

            try
            {
                var ketQua = await _momoPaymentService.XacNhanReturnAsync(
                    nguoiDungId,
                    request,
                    cancellationToken
                );

                return Ok(ketQua);
            }
            catch (ThanhToanServiceException ex)
            {
                return Problem(
                    statusCode: ex.StatusCode,
                    title: "Xác nhận thanh toán MoMo thất bại",
                    detail: ex.Message
                );
            }
        }

        [HttpPost("momo/ipn")]
        [AllowAnonymous]
        public async Task<IActionResult> NhanIpnMomo(
            [FromBody] MomoIpnRequestDto request,
            CancellationToken cancellationToken)
        {
            try
            {
                await _momoPaymentService.XuLyIpnAsync(request, cancellationToken);
                return NoContent();
            }
            catch (ThanhToanServiceException ex)
            {
                return Problem(
                    statusCode: ex.StatusCode,
                    title: "IPN MoMo không hợp lệ",
                    detail: ex.Message
                );
            }
        }
    }
}
