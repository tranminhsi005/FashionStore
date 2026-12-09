using System.Security.Cryptography;
using System.Text;
using FashionStore.API.Configurations;
using FashionStore.API.Data;
using FashionStore.API.Interfaces;
using FashionStore.API.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace FashionStore.API.Services
{
    public class OtpService : IOtpService
    {
        private const int SoLanThuToiDa = 5;

        private static readonly SemaphoreSlim _schemaLock = new(1, 1);
        private static bool _daKhoiTaoBang;

        private readonly AppDbContext _context;
        private readonly EmailOptions _emailOptions;
        private readonly byte[] _khoaBamOtp;

        public OtpService(
            AppDbContext context,
            IOptions<EmailOptions> emailOptions,
            IOptions<JwtOptions> jwtOptions)
        {
            _context = context;
            _emailOptions = emailOptions.Value;
            _khoaBamOtp = Convert.FromBase64String(jwtOptions.Value.Secret);
        }

        public async Task<(Guid OtpId, string MaOtp, int SoPhutHetHan)> TaoVaLuuOtpAsync(
            string email,
            string mucDich,
            CancellationToken cancellationToken)
        {
            await DamBaoBangTonTaiAsync(cancellationToken);

            string emailChuan = email.Trim().ToLowerInvariant();
            string mucDichChuan = mucDich.Trim().ToLowerInvariant();
            DateTimeOffset hienTai = DateTimeOffset.UtcNow;

            int cooldownGiay = _emailOptions.OtpResendCooldownSeconds > 0
                ? _emailOptions.OtpResendCooldownSeconds
                : 60;
            int soPhutHetHan = _emailOptions.OtpExpireMinutes > 0
                ? _emailOptions.OtpExpireMinutes
                : 5;

            var otpGanNhat = await _context.MaOtpXacThucs
                .Where(x =>
                    x.Email == emailChuan &&
                    x.MucDich == mucDichChuan &&
                    x.DaSuDungLuc == null)
                .OrderByDescending(x => x.NgayTao)
                .FirstOrDefaultAsync(cancellationToken);

            if (otpGanNhat != null)
            {
                double giayDaQua = (hienTai - otpGanNhat.NgayTao).TotalSeconds;
                if (giayDaQua >= 0 && giayDaQua < cooldownGiay)
                {
                    int giayConLai = (int)Math.Ceiling(cooldownGiay - giayDaQua);
                    throw new AuthServiceException(
                        429,
                        $"Vui lòng đợi {giayConLai} giây trước khi gửi lại mã OTP."
                    );
                }
            }

            // Vô hiệu hóa các OTP cũ chưa dùng cùng (email, mục đích)
            var cacOtpCu = await _context.MaOtpXacThucs
                .Where(x =>
                    x.Email == emailChuan &&
                    x.MucDich == mucDichChuan &&
                    x.DaSuDungLuc == null)
                .ToListAsync(cancellationToken);

            foreach (var cu in cacOtpCu)
            {
                cu.DaSuDungLuc = hienTai;
            }

            string maOtp = RandomNumberGenerator.GetInt32(100000, 1000000).ToString("D6");

            var banGhi = new MaOtpXacThuc
            {
                Id = Guid.NewGuid(),
                Email = emailChuan,
                MucDich = mucDichChuan,
                MaOtpHash = BamOtp(emailChuan, mucDichChuan, maOtp),
                SoLanThu = 0,
                HetHanLuc = hienTai.AddMinutes(soPhutHetHan),
                DaSuDungLuc = null,
                NgayTao = hienTai
            };

            _context.MaOtpXacThucs.Add(banGhi);
            await _context.SaveChangesAsync(cancellationToken);

            return (banGhi.Id, maOtp, soPhutHetHan);
        }

        public async Task HuyOtpAsync(
            Guid otpId,
            CancellationToken cancellationToken)
        {
            await DamBaoBangTonTaiAsync(cancellationToken);

            var banGhi = await _context.MaOtpXacThucs
                .FirstOrDefaultAsync(x => x.Id == otpId, cancellationToken);

            if (banGhi != null)
            {
                _context.MaOtpXacThucs.Remove(banGhi);
                await _context.SaveChangesAsync(cancellationToken);
            }
        }

        public async Task XacThucVaSuDungOtpAsync(
            string email,
            string mucDich,
            string maOtp,
            CancellationToken cancellationToken)
        {
            await DamBaoBangTonTaiAsync(cancellationToken);

            string emailChuan = email.Trim().ToLowerInvariant();
            string mucDichChuan = mucDich.Trim().ToLowerInvariant();
            string maNhap = (maOtp ?? string.Empty).Trim();
            DateTimeOffset hienTai = DateTimeOffset.UtcNow;

            var banGhi = await _context.MaOtpXacThucs
                .Where(x =>
                    x.Email == emailChuan &&
                    x.MucDich == mucDichChuan &&
                    x.DaSuDungLuc == null)
                .OrderByDescending(x => x.NgayTao)
                .FirstOrDefaultAsync(cancellationToken);

            if (banGhi == null || banGhi.HetHanLuc <= hienTai)
            {
                if (banGhi != null)
                {
                    banGhi.DaSuDungLuc = hienTai;
                    await _context.SaveChangesAsync(cancellationToken);
                }

                throw new AuthServiceException(
                    400,
                    "Mã OTP không tồn tại hoặc đã hết hạn. Vui lòng yêu cầu mã mới."
                );
            }

            if (banGhi.SoLanThu >= SoLanThuToiDa)
            {
                banGhi.DaSuDungLuc = hienTai;
                await _context.SaveChangesAsync(cancellationToken);

                throw new AuthServiceException(
                    400,
                    "Bạn đã nhập sai mã OTP quá 5 lần. Vui lòng yêu cầu mã mới."
                );
            }

            string hashNhap = BamOtp(emailChuan, mucDichChuan, maNhap);
            byte[] bytesNhap = Encoding.UTF8.GetBytes(hashNhap);
            byte[] bytesLuu = Encoding.UTF8.GetBytes(banGhi.MaOtpHash);

            bool khop = bytesNhap.Length == bytesLuu.Length &&
                        CryptographicOperations.FixedTimeEquals(bytesNhap, bytesLuu);

            if (!khop)
            {
                banGhi.SoLanThu += 1;
                if (banGhi.SoLanThu >= SoLanThuToiDa)
                {
                    banGhi.DaSuDungLuc = hienTai;
                }

                await _context.SaveChangesAsync(cancellationToken);

                int conLai = Math.Max(0, SoLanThuToiDa - banGhi.SoLanThu);
                throw new AuthServiceException(
                    400,
                    conLai > 0
                        ? $"Mã OTP không chính xác. Bạn còn {conLai} lần thử."
                        : "Bạn đã nhập sai mã OTP quá 5 lần. Vui lòng yêu cầu mã mới."
                );
            }

            banGhi.DaSuDungLuc = hienTai;
            await _context.SaveChangesAsync(cancellationToken);
        }

        private string BamOtp(string email, string mucDich, string maOtp)
        {
            byte[] payload = Encoding.UTF8.GetBytes($"{email}|{mucDich}|{maOtp}");
            byte[] mac = HMACSHA256.HashData(_khoaBamOtp, payload);
            return Convert.ToHexString(mac).ToLowerInvariant();
        }

        private async Task DamBaoBangTonTaiAsync(CancellationToken cancellationToken)
        {
            if (_daKhoiTaoBang)
            {
                return;
            }

            await _schemaLock.WaitAsync(cancellationToken);
            try
            {
                if (_daKhoiTaoBang)
                {
                    return;
                }

                const string sql = @"
CREATE TABLE IF NOT EXISTS public.ma_otp_xac_thuc (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email varchar(320) NOT NULL,
    muc_dich varchar(40) NOT NULL,
    ma_otp_hash varchar(128) NOT NULL,
    so_lan_thu integer NOT NULL DEFAULT 0,
    het_han_luc timestamp with time zone NOT NULL,
    da_su_dung_luc timestamp with time zone NULL,
    ngay_tao timestamp with time zone NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_ma_otp_email_muc_dich
    ON public.ma_otp_xac_thuc (email, muc_dich, ngay_tao DESC);";

                await _context.Database.ExecuteSqlRawAsync(sql, cancellationToken);
                _daKhoiTaoBang = true;
            }
            finally
            {
                _schemaLock.Release();
            }
        }
    }
}
