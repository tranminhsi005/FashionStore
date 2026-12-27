using FashionStore.API.DTOs.Auth;
using FashionStore.API.Interfaces;
using FashionStore.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FashionStore.API.Controllers
{
    [ApiController]
    [Route("api/v1/auth")]
    public class AuthController : ApiControllerBase
    {
        private readonly IAuthService _authService;
        private readonly IConfiguration _configuration;

        private const string TenCookieRefresh = "refresh_token";
        private const string DuongDanCookie = "/api/v1/auth";

        public AuthController(
            IAuthService authService,
            IConfiguration configuration)
        {
            _authService = authService;
            _configuration = configuration;
        }

        // POST: api/v1/auth/gui-otp-dang-ky
        [AllowAnonymous]
        [HttpPost("gui-otp-dang-ky")]
        public Task<IActionResult> GuiOtpDangKy(
            [FromBody] GuiOtpDangKyRequestDto dto,
            CancellationToken cancellationToken)
        {
            return ThucThiSuccessAsync(async () =>
            {
                await _authService.GuiOtpDangKyAsync(dto, cancellationToken);

                return Ok(new
                {
                    success = true,
                    message = "Mã OTP xác thực đã được gửi tới email của bạn."
                });
            });
        }

        // POST: api/v1/auth/dang-ky
        [AllowAnonymous]
        [HttpPost("dang-ky")]
        public Task<IActionResult> DangKy(
            [FromBody] DangKyRequestDto dto,
            CancellationToken cancellationToken)
        {
            return ThucThiSuccessAsync(async () =>
            {
                var ketQua = await _authService.DangKyAsync(dto, cancellationToken);

                return StatusCode(StatusCodes.Status201Created, new
                {
                    success = true,
                    message = "Đăng ký tài khoản thành công.",
                    data = ketQua
                });
            });
        }

        // POST: api/v1/auth/quen-mat-khau/gui-otp
        [AllowAnonymous]
        [HttpPost("quen-mat-khau/gui-otp")]
        public Task<IActionResult> GuiOtpQuenMatKhau(
            [FromBody] QuenMatKhauGuiOtpRequestDto dto,
            CancellationToken cancellationToken)
        {
            return ThucThiSuccessAsync(async () =>
            {
                await _authService.GuiOtpQuenMatKhauAsync(dto, cancellationToken);

                return Ok(new
                {
                    success = true,
                    message = "Mã OTP khôi phục mật khẩu đã được gửi tới email của bạn."
                });
            });
        }

        // POST: api/v1/auth/quen-mat-khau/dat-lai
        [AllowAnonymous]
        [HttpPost("quen-mat-khau/dat-lai")]
        public Task<IActionResult> DatLaiMatKhau(
            [FromBody] DatLaiMatKhauRequestDto dto,
            CancellationToken cancellationToken)
        {
            return ThucThiSuccessAsync(async () =>
            {
                await _authService.DatLaiMatKhauAsync(dto, cancellationToken);

                return Ok(new
                {
                    success = true,
                    message = "Đặt lại mật khẩu thành công. Hãy đăng nhập bằng mật khẩu mới."
                });
            });
        }

        // POST: api/v1/auth/dang-nhap
        [AllowAnonymous]
        [HttpPost("dang-nhap")]
        public Task<IActionResult> DangNhap(
            [FromBody] DangNhapRequestDto dto,
            CancellationToken cancellationToken)
        {
            return ThucThiSuccessAsync(async () =>
            {
                string? thietBi = Request.Headers["User-Agent"].ToString();
                var diaChiIp = HttpContext.Connection.RemoteIpAddress;

                var ketQua = await _authService.DangNhapAsync(
                    dto, thietBi, diaChiIp, cancellationToken);

                // Luu refresh token trong cookie HttpOnly, chi tra access token trong JSON.
                DatRefreshCookie(ketQua.RefreshToken, ketQua.RefreshTokenHetHanLuc);

                return Ok(new
                {
                    success = true,
                    message = "Đăng nhập thành công.",
                    data = ketQua.Response
                });
            });
        }

        // POST: api/v1/auth/lam-moi-token
        [AllowAnonymous]
        [HttpPost("lam-moi-token")]
        public async Task<IActionResult> LamMoiToken(
            CancellationToken cancellationToken)
        {
            if (!NguonCookieDuocPhep())
            {
                return StatusCode(StatusCodes.Status403Forbidden, new
                {
                    success = false,
                    message = "Nguồn yêu cầu không được phép."
                });
            }

            if (!Request.Cookies.TryGetValue(TenCookieRefresh, out string? refreshToken))
            {
                return Unauthorized(new
                {
                    success = false,
                    message = "Không tìm thấy refresh token."
                });
            }

            try
            {
                string? thietBi = Request.Headers["User-Agent"].ToString();
                var diaChiIp = HttpContext.Connection.RemoteIpAddress;

                var ketQua = await _authService.LamMoiTokenAsync(
                    refreshToken, thietBi, diaChiIp, cancellationToken);

                DatRefreshCookie(ketQua.RefreshToken, ketQua.RefreshTokenHetHanLuc);

                return Ok(new
                {
                    success = true,
                    message = "Làm mới token thành công.",
                    data = ketQua.Response
                });
            }
            catch (AuthServiceException ex)
            {
                XoaRefreshCookie();
                return TraLoiSuccessFalse(ex);
            }
        }

        // POST: api/v1/auth/dang-xuat
        [AllowAnonymous]
        [HttpPost("dang-xuat")]
        public async Task<IActionResult> DangXuat(
            CancellationToken cancellationToken)
        {
            if (!NguonCookieDuocPhep())
            {
                return StatusCode(StatusCodes.Status403Forbidden, new
                {
                    success = false,
                    message = "Nguồn yêu cầu không được phép."
                });
            }

            Request.Cookies.TryGetValue(TenCookieRefresh, out string? refreshToken);
            await _authService.DangXuatAsync(refreshToken, cancellationToken);
            XoaRefreshCookie();

            return NoContent();
        }

        // GET: api/v1/auth/toi
        [Authorize]
        [HttpGet("toi")]
        public Task<IActionResult> Toi(CancellationToken cancellationToken)
        {
            if (!TryLayNguoiDungId(out Guid nguoiDungId))
            {
                return Task.FromResult<IActionResult>(Unauthorized(new
                {
                    success = false,
                    message = "Access token không hợp lệ."
                }));
            }

            return ThucThiSuccessAsync(async () =>
            {
                var ketQua = await _authService.LayThongTinHienTaiAsync(
                    nguoiDungId, cancellationToken);

                return Ok(new
                {
                    success = true,
                    data = ketQua
                });
            });
        }

        private static CookieOptions TaoCookieOptions(DateTimeOffset? hetHan = null)
        {
            var options = new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.None,
                Path = DuongDanCookie
            };

            if (hetHan.HasValue)
            {
                options.Expires = hetHan.Value;
                options.IsEssential = true;
            }

            return options;
        }

        private void DatRefreshCookie(string refreshToken, DateTimeOffset hetHan)
        {
            Response.Cookies.Append(
                TenCookieRefresh, refreshToken, TaoCookieOptions(hetHan));
        }

        private void XoaRefreshCookie()
        {
            Response.Cookies.Delete(TenCookieRefresh, TaoCookieOptions());
        }

        private bool NguonCookieDuocPhep()
        {
            // Custom header buoc trinh duyet qua CORS preflight de chong CSRF.
            if (Request.Headers["X-Auth-Action"].ToString() != "1")
            {
                return false;
            }

            string origin = Request.Headers["Origin"].ToString();
            if (string.IsNullOrWhiteSpace(origin))
            {
                return false;
            }

            string originHienTai = $"{Request.Scheme}://{Request.Host}";
            if (string.Equals(origin, originHienTai, StringComparison.OrdinalIgnoreCase))
            {
                return true;
            }

            var danhSachNguon = _configuration
                .GetSection("Cors:AllowedOrigins")
                .Get<string[]>() ?? Array.Empty<string>();

            return danhSachNguon.Any(x =>
                string.Equals(
                    x.TrimEnd('/'),
                    origin.TrimEnd('/'),
                    StringComparison.OrdinalIgnoreCase));
        }
    }
}
