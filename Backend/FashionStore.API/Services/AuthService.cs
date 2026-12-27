using System.IdentityModel.Tokens.Jwt;
using System.Net;
using System.Net.Mail;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using FashionStore.API.Configurations;
using FashionStore.API.Data;
using FashionStore.API.DTOs.Auth;
using FashionStore.API.Helpers;
using FashionStore.API.Interfaces;
using FashionStore.API.Models.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace FashionStore.API.Services
{
    public class AuthService : IAuthService
    {
        private readonly AppDbContext _context;
        private readonly IPasswordHasher<NguoiDung> _passwordHasher;
        private readonly JwtOptions _jwtOptions;
        private readonly IOtpService _otpService;
        private readonly IEmailService _emailService;
        private readonly byte[] _khoaKy;

        public AuthService(
            AppDbContext context,
            IPasswordHasher<NguoiDung> passwordHasher,
            IOptions<JwtOptions> jwtOptions,
            IOtpService otpService,
            IEmailService emailService)
        {
            _context = context;
            _passwordHasher = passwordHasher;
            _jwtOptions = jwtOptions.Value;
            _otpService = otpService;
            _emailService = emailService;
            _khoaKy = Convert.FromBase64String(_jwtOptions.Secret);
        }

        // =====================================================
        // 0. GUI OTP XAC THUC GMAIL DANG KY
        // =====================================================

        public async Task GuiOtpDangKyAsync(
            GuiOtpDangKyRequestDto dto,
            CancellationToken cancellationToken)
        {
            string email = dto.Email.Trim().ToLowerInvariant();
            if (!KiemTraEmailHopLe(email))
            {
                throw new AuthServiceException(400, "Địa chỉ email không hợp lệ. Vui lòng kiểm tra lại.");
            }

            bool emailDaTonTai = await _context.NguoiDungs
                .AnyAsync(x => x.Email.ToLower() == email, cancellationToken);
            if (emailDaTonTai)
            {
                throw new AuthServiceException(409, "Email đã được sử dụng.");
            }

            await TaoVaGuiOtpAnToanAsync(
                email,
                "dang_ky",
                (maOtp, soPhutHetHan) =>
                    _emailService.GuiEmailOtpDangKyAsync(email, maOtp, soPhutHetHan, cancellationToken),
                cancellationToken);
        }

        // =====================================================
        // 1. DANG KY
        // =====================================================

        public async Task<DangKyResponseDto> DangKyAsync(
            DangKyRequestDto dto,
            CancellationToken cancellationToken)
        {
            string email = dto.Email.Trim().ToLowerInvariant();
            if (!KiemTraEmailHopLe(email))
            {
                throw new AuthServiceException(400, "Địa chỉ email không hợp lệ. Vui lòng kiểm tra lại.");
            }

            string hoTen = dto.HoTen.Trim();
            if (string.IsNullOrWhiteSpace(hoTen))
            {
                throw new AuthServiceException(400, "Họ tên không được để trống.");
            }

            if (!KiemTraMatKhau(dto.MatKhau))
            {
                throw new AuthServiceException(
                    400,
                    "Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường và số.");
            }

            bool emailDaTonTai = await _context.NguoiDungs
                .AnyAsync(x => x.Email.ToLower() == email, cancellationToken);
            if (emailDaTonTai)
            {
                throw new AuthServiceException(409, "Email đã được sử dụng.");
            }

            var vaiTro = await _context.VaiTros
                .FirstOrDefaultAsync(x => x.Ma == "khach_hang", cancellationToken)
                ?? throw new InvalidOperationException(
                    "Không tìm thấy vai trò khach_hang trong database. Hãy kiểm tra dữ liệu khởi tạo.");

            await _otpService.XacThucVaSuDungOtpAsync(
                email,
                "dang_ky",
                dto.MaOtp.Trim(),
                cancellationToken);

            DateTimeOffset hienTai = DateTimeOffset.UtcNow;
            var nguoiDung = new NguoiDung
            {
                Id = Guid.NewGuid(),
                HoTen = hoTen,
                Email = email,
                SoDienThoai = string.IsNullOrWhiteSpace(dto.SoDienThoai) ? null : dto.SoDienThoai.Trim(),
                EmailDaXacMinh = true,
                DangHoatDong = true,
                NgayTao = hienTai,
                NgayCapNhat = hienTai
            };
            nguoiDung.MatKhauHash = _passwordHasher.HashPassword(nguoiDung, dto.MatKhau);

            await DbLockHelper.ThucThiTrongTransactionAsync(
                _context,
                async () =>
                {
                    _context.NguoiDungs.Add(nguoiDung);
                    _context.NguoiDungVaiTros.Add(new NguoiDungVaiTro
                    {
                        NguoiDungId = nguoiDung.Id,
                        VaiTroId = vaiTro.Id,
                        NgayGan = hienTai
                    });

                    await DbLockHelper.LuuHoacNemLoiTrungAsync(
                        _context,
                        () => new AuthServiceException(409, "Email đã được sử dụng."),
                        cancellationToken);
                    return true;
                },
                cancellationToken);

            return new DangKyResponseDto
            {
                Id = nguoiDung.Id,
                HoTen = nguoiDung.HoTen,
                Email = nguoiDung.Email,
                SoDienThoai = nguoiDung.SoDienThoai,
                NgayTao = nguoiDung.NgayTao
            };
        }

        // =====================================================
        // 1B. QUEN MAT KHAU - GUI OTP VA DAT LAI MAT KHAU
        // =====================================================

        public async Task GuiOtpQuenMatKhauAsync(
            QuenMatKhauGuiOtpRequestDto dto,
            CancellationToken cancellationToken)
        {
            string email = dto.Email.Trim().ToLowerInvariant();
            var nguoiDung = await _context.NguoiDungs
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Email.ToLower() == email, cancellationToken)
                ?? throw new AuthServiceException(404, "Không tìm thấy tài khoản nào đăng ký với email này.");

            if (!nguoiDung.DangHoatDong)
            {
                throw new AuthServiceException(403, "Tài khoản này đã bị vô hiệu hóa.");
            }

            await TaoVaGuiOtpAnToanAsync(
                email,
                "quen_mat_khau",
                (maOtp, soPhutHetHan) => _emailService.GuiEmailOtpQuenMatKhauAsync(
                    email,
                    nguoiDung.HoTen,
                    maOtp,
                    soPhutHetHan,
                    cancellationToken),
                cancellationToken);
        }

        public async Task DatLaiMatKhauAsync(
            DatLaiMatKhauRequestDto dto,
            CancellationToken cancellationToken)
        {
            string email = dto.Email.Trim().ToLowerInvariant();
            if (!KiemTraMatKhau(dto.MatKhauMoi))
            {
                throw new AuthServiceException(
                    400,
                    "Mật khẩu mới phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường và số.");
            }

            var nguoiDung = await _context.NguoiDungs
                .FirstOrDefaultAsync(x => x.Email.ToLower() == email, cancellationToken)
                ?? throw new AuthServiceException(404, "Không tìm thấy tài khoản nào đăng ký với email này.");

            if (!nguoiDung.DangHoatDong)
            {
                throw new AuthServiceException(403, "Tài khoản này đã bị vô hiệu hóa.");
            }

            await _otpService.XacThucVaSuDungOtpAsync(
                email,
                "quen_mat_khau",
                dto.MaOtp.Trim(),
                cancellationToken);

            DateTimeOffset hienTai = DateTimeOffset.UtcNow;
            nguoiDung.MatKhauHash = _passwordHasher.HashPassword(nguoiDung, dto.MatKhauMoi);
            nguoiDung.NgayCapNhat = hienTai;
            await _context.SaveChangesAsync(cancellationToken);

            await ThuHoiTatCaPhienAsync(nguoiDung.Id, hienTai, cancellationToken);
        }

        // =====================================================
        // 2. DANG NHAP
        // =====================================================

        public async Task<AuthTokenResult> DangNhapAsync(
            DangNhapRequestDto dto,
            string? thietBi,
            IPAddress? diaChiIp,
            CancellationToken cancellationToken)
        {
            string email = dto.Email.Trim().ToLowerInvariant();
            var nguoiDung = await _context.NguoiDungs
                .Include(x => x.NguoiDungVaiTros)
                    .ThenInclude(x => x.VaiTro)
                .FirstOrDefaultAsync(x => x.Email.ToLower() == email, cancellationToken)
                ?? throw new AuthServiceException(401, "Email hoặc mật khẩu không chính xác.");

            if (!nguoiDung.DangHoatDong)
            {
                throw new AuthServiceException(403, "Tài khoản hiện đã bị khóa.");
            }

            var ketQua = _passwordHasher.VerifyHashedPassword(
                nguoiDung,
                nguoiDung.MatKhauHash,
                dto.MatKhau);

            if (ketQua == PasswordVerificationResult.Failed)
            {
                throw new AuthServiceException(401, "Email hoặc mật khẩu không chính xác.");
            }

            if (ketQua == PasswordVerificationResult.SuccessRehashNeeded)
            {
                nguoiDung.MatKhauHash = _passwordHasher.HashPassword(nguoiDung, dto.MatKhau);
            }

            var danhSachVaiTro = nguoiDung.NguoiDungVaiTros
                .Select(x => x.VaiTro.Ma)
                .Distinct()
                .ToList();

            if (danhSachVaiTro.Count == 0)
            {
                throw new AuthServiceException(403, "Tài khoản chưa được gán vai trò.");
            }

            string refreshToken = TaoRefreshToken();
            DateTimeOffset hienTai = DateTimeOffset.UtcNow;
            DateTimeOffset refreshHetHan = hienTai.AddDays(_jwtOptions.RefreshTokenDays);

            _context.PhienDangNhaps.Add(TaoPhienDangNhap(
                nguoiDung.Id,
                BamRefreshToken(refreshToken),
                thietBi,
                diaChiIp,
                hienTai,
                refreshHetHan));

            await _context.SaveChangesAsync(cancellationToken);

            return TaoBoToken(nguoiDung, danhSachVaiTro, refreshToken, refreshHetHan);
        }

        // =====================================================
        // 3. LAM MOI TOKEN (REFRESH TOKEN ROTATION)
        // =====================================================

        public async Task<AuthTokenResult> LamMoiTokenAsync(
            string refreshToken,
            string? thietBi,
            IPAddress? diaChiIp,
            CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(refreshToken))
            {
                throw new AuthServiceException(401, "Refresh token không hợp lệ.");
            }

            string tokenHash = BamRefreshToken(refreshToken);
            DateTimeOffset hienTai = DateTimeOffset.UtcNow;

            // Giu transaction tuong minh vi cac nhanh reuse/het han/khoa tai khoan can commit thao tac thu hoi truoc khi nem 401.
            await using var transaction = await _context.Database.BeginTransactionAsync(cancellationToken);

            var phienCu = await _context.PhienDangNhaps
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.RefreshTokenHash == tokenHash, cancellationToken)
                ?? throw new AuthServiceException(401, "Refresh token không hợp lệ.");

            if (phienCu.DaThuHoiLuc.HasValue)
            {
                if (!string.IsNullOrEmpty(phienCu.ThayTheBoiHash))
                {
                    await ThuHoiTatCaPhienAsync(phienCu.NguoiDungId, hienTai, cancellationToken);
                    await transaction.CommitAsync(cancellationToken);
                    throw new AuthServiceException(
                        401,
                        "Phát hiện refresh token đã được sử dụng lại. Vui lòng đăng nhập lại.");
                }

                throw new AuthServiceException(401, "Phiên đăng nhập đã bị thu hồi.");
            }

            if (phienCu.HetHanLuc <= hienTai)
            {
                await _context.PhienDangNhaps
                    .Where(x => x.Id == phienCu.Id && x.DaThuHoiLuc == null)
                    .ExecuteUpdateAsync(
                        s => s.SetProperty(x => x.DaThuHoiLuc, hienTai),
                        cancellationToken);
                await transaction.CommitAsync(cancellationToken);
                throw new AuthServiceException(401, "Refresh token đã hết hạn.");
            }

            var nguoiDung = await _context.NguoiDungs
                .Include(x => x.NguoiDungVaiTros)
                    .ThenInclude(x => x.VaiTro)
                .FirstOrDefaultAsync(x => x.Id == phienCu.NguoiDungId, cancellationToken);

            if (nguoiDung == null || !nguoiDung.DangHoatDong)
            {
                await ThuHoiTatCaPhienAsync(phienCu.NguoiDungId, hienTai, cancellationToken);
                await transaction.CommitAsync(cancellationToken);
                throw new AuthServiceException(401, "Tài khoản không còn hoạt động.");
            }

            var danhSachVaiTro = nguoiDung.NguoiDungVaiTros
                .Select(x => x.VaiTro.Ma)
                .Distinct()
                .ToList();

            string tokenMoi = TaoRefreshToken();
            string tokenMoiHash = BamRefreshToken(tokenMoi);
            DateTimeOffset tokenMoiHetHan = hienTai.AddDays(_jwtOptions.RefreshTokenDays);

            // Cap nhat co dieu kien de chi 1 request dong thoi xoay duoc refresh token.
            int soDongCapNhat = await _context.PhienDangNhaps
                .Where(x =>
                    x.Id == phienCu.Id &&
                    x.DaThuHoiLuc == null &&
                    x.HetHanLuc > hienTai)
                .ExecuteUpdateAsync(
                    s => s
                        .SetProperty(x => x.DaThuHoiLuc, hienTai)
                        .SetProperty(x => x.ThayTheBoiHash, tokenMoiHash),
                    cancellationToken);

            if (soDongCapNhat != 1)
            {
                await transaction.RollbackAsync(cancellationToken);
                throw new AuthServiceException(401, "Refresh token không còn hợp lệ. Hãy đăng nhập lại.");
            }

            _context.PhienDangNhaps.Add(TaoPhienDangNhap(
                nguoiDung.Id,
                tokenMoiHash,
                thietBi,
                diaChiIp,
                hienTai,
                tokenMoiHetHan));

            await _context.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            return TaoBoToken(nguoiDung, danhSachVaiTro, tokenMoi, tokenMoiHetHan);
        }

        // =====================================================
        // 4. DANG XUAT
        // =====================================================

        public async Task DangXuatAsync(
            string? refreshToken,
            CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(refreshToken))
            {
                return;
            }

            string tokenHash = BamRefreshToken(refreshToken);
            var phien = await _context.PhienDangNhaps
                .FirstOrDefaultAsync(x => x.RefreshTokenHash == tokenHash, cancellationToken);

            if (phien == null || phien.DaThuHoiLuc.HasValue)
            {
                return;
            }

            phien.DaThuHoiLuc = DateTimeOffset.UtcNow;
            await _context.SaveChangesAsync(cancellationToken);
        }

        // =====================================================
        // 5. LAY THONG TIN NGUOI DUNG HIEN TAI
        // =====================================================

        public async Task<NguoiDungResponseDto> LayThongTinHienTaiAsync(
            Guid nguoiDungId,
            CancellationToken cancellationToken)
        {
            var nguoiDung = await _context.NguoiDungs
                .Include(x => x.NguoiDungVaiTros)
                    .ThenInclude(x => x.VaiTro)
                .FirstOrDefaultAsync(x => x.Id == nguoiDungId, cancellationToken)
                ?? throw new AuthServiceException(404, "Không tìm thấy người dùng.");

            if (!nguoiDung.DangHoatDong)
            {
                throw new AuthServiceException(403, "Tài khoản đã bị khóa.");
            }

            return TaoNguoiDungResponse(nguoiDung);
        }

        // =====================================================
        // PRIVATE HELPERS
        // =====================================================

        private async Task TaoVaGuiOtpAnToanAsync(
            string email,
            string mucDich,
            Func<string, int, Task> guiEmailAsync,
            CancellationToken cancellationToken)
        {
            var (otpId, maOtp, soPhutHetHan) = await _otpService.TaoVaLuuOtpAsync(
                email,
                mucDich,
                cancellationToken);

            try
            {
                await guiEmailAsync(maOtp, soPhutHetHan);
            }
            catch
            {
                await _otpService.HuyOtpAsync(otpId, CancellationToken.None);
                throw;
            }
        }

        private Task ThuHoiTatCaPhienAsync(
            Guid nguoiDungId,
            DateTimeOffset hienTai,
            CancellationToken cancellationToken)
        {
            return _context.PhienDangNhaps
                .Where(x => x.NguoiDungId == nguoiDungId && x.DaThuHoiLuc == null)
                .ExecuteUpdateAsync(
                    s => s.SetProperty(x => x.DaThuHoiLuc, hienTai),
                    cancellationToken);
        }

        private PhienDangNhap TaoPhienDangNhap(
            Guid nguoiDungId,
            string refreshTokenHash,
            string? thietBi,
            IPAddress? diaChiIp,
            DateTimeOffset hienTai,
            DateTimeOffset hetHanLuc)
        {
            return new PhienDangNhap
            {
                Id = Guid.NewGuid(),
                NguoiDungId = nguoiDungId,
                RefreshTokenHash = refreshTokenHash,
                ThayTheBoiHash = null,
                ThietBi = GioiHanChuoi(thietBi, 250),
                DiaChiIp = diaChiIp,
                HetHanLuc = hetHanLuc,
                DaThuHoiLuc = null,
                NgayTao = hienTai
            };
        }

        private bool KiemTraMatKhau(string matKhau)
        {
            return !string.IsNullOrWhiteSpace(matKhau) &&
                   matKhau.Length >= 8 &&
                   matKhau.Any(char.IsUpper) &&
                   matKhau.Any(char.IsLower) &&
                   matKhau.Any(char.IsDigit);
        }

        private string TaoRefreshToken()
        {
            byte[] bytes = RandomNumberGenerator.GetBytes(64);
            return Convert.ToBase64String(bytes)
                .Replace("+", "-")
                .Replace("/", "_")
                .TrimEnd('=');
        }

        private string BamRefreshToken(string refreshToken)
        {
            byte[] hash = SHA256.HashData(Encoding.UTF8.GetBytes(refreshToken));
            return Convert.ToHexString(hash);
        }

        private string? GioiHanChuoi(string? value, int maxLength)
        {
            if (string.IsNullOrWhiteSpace(value))
            {
                return null;
            }

            string trimmed = value.Trim();
            return trimmed.Length > maxLength ? trimmed.Substring(0, maxLength) : trimmed;
        }

        private NguoiDungResponseDto TaoNguoiDungResponse(NguoiDung nguoiDung)
        {
            return new NguoiDungResponseDto
            {
                Id = nguoiDung.Id,
                HoTen = nguoiDung.HoTen,
                Email = nguoiDung.Email,
                SoDienThoai = nguoiDung.SoDienThoai,
                VaiTros = nguoiDung.NguoiDungVaiTros
                    .Select(x => x.VaiTro.Ma)
                    .Distinct()
                    .ToList(),
                NgayTao = nguoiDung.NgayTao
            };
        }

        private AuthTokenResult TaoBoToken(
            NguoiDung nguoiDung,
            List<string> danhSachVaiTro,
            string refreshToken,
            DateTimeOffset refreshHetHan)
        {
            DateTimeOffset hienTai = DateTimeOffset.UtcNow;
            DateTimeOffset accessHetHan = hienTai.AddMinutes(_jwtOptions.AccessTokenMinutes);

            var danhSachClaims = new List<Claim>
            {
                new(JwtRegisteredClaimNames.Sub, nguoiDung.Id.ToString()),
                new(JwtRegisteredClaimNames.Email, nguoiDung.Email),
                new("name", nguoiDung.HoTen),
                new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
            };

            foreach (var vaiTro in danhSachVaiTro)
            {
                danhSachClaims.Add(new Claim("role", vaiTro));
            }

            var credentials = new SigningCredentials(
                new SymmetricSecurityKey(_khoaKy),
                SecurityAlgorithms.HmacSha256);

            var jwt = new JwtSecurityToken(
                issuer: _jwtOptions.Issuer,
                audience: _jwtOptions.Audience,
                claims: danhSachClaims,
                notBefore: hienTai.UtcDateTime,
                expires: accessHetHan.UtcDateTime,
                signingCredentials: credentials);

            return new AuthTokenResult
            {
                Response = new DangNhapResponseDto
                {
                    AccessToken = new JwtSecurityTokenHandler().WriteToken(jwt),
                    TokenType = "Bearer",
                    ExpiresIn = _jwtOptions.AccessTokenMinutes * 60,
                    NguoiDung = TaoNguoiDungResponse(nguoiDung)
                },
                RefreshToken = refreshToken,
                RefreshTokenHetHanLuc = refreshHetHan
            };
        }

        private static bool KiemTraEmailHopLe(string email)
        {
            if (string.IsNullOrWhiteSpace(email) || email.Any(char.IsWhiteSpace))
            {
                return false;
            }

            if (!MailAddress.TryCreate(email, out var address) ||
                !address.Address.Equals(email, StringComparison.OrdinalIgnoreCase))
            {
                return false;
            }

            int atIndex = email.IndexOf('@');
            if (atIndex <= 0 || atIndex != email.LastIndexOf('@'))
            {
                return false;
            }

            string domain = email[(atIndex + 1)..];
            int dotIndex = domain.IndexOf('.');
            if (dotIndex <= 0 || dotIndex == domain.Length - 1 || domain.Contains("..", StringComparison.Ordinal))
            {
                return false;
            }

            string[] labels = domain.Split('.');
            return labels.Length >= 2 &&
                   labels.All(l => !string.IsNullOrEmpty(l)) &&
                   labels[^1].Length >= 2;
        }
    }
}
