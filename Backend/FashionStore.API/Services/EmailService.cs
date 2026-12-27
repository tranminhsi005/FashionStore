using System.Globalization;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Net.Mail;
using System.Text;
using FashionStore.API.Configurations;
using FashionStore.API.DTOs.Email;
using FashionStore.API.Interfaces;
using Microsoft.Extensions.Options;

namespace FashionStore.API.Services
{
    public class EmailService : IEmailService
    {
        private static readonly CultureInfo ViCulture = CultureInfo.GetCultureInfo("vi-VN");
        private static readonly TimeSpan HttpTimeout = TimeSpan.FromSeconds(15);

        private readonly HttpClient _httpClient;
        private readonly EmailOptions _options;
        private readonly ILogger<EmailService> _logger;

        public EmailService(
            HttpClient httpClient,
            IOptions<EmailOptions> options,
            ILogger<EmailService> logger)
        {
            _httpClient = httpClient;
            _options = options.Value;
            _logger = logger;
        }

        // =====================================================
        // 1. OTP DANG KY TAI KHOAN
        // =====================================================

        public async Task GuiEmailOtpDangKyAsync(
            string emailNhan,
            string maOtp,
            int soPhutHetHan,
            CancellationToken cancellationToken)
        {
            string tieuDe = $"[FashionStore] Mã OTP xác thực email đăng ký: {maOtp}";
            string noiDung = TaoKhungHtml(
                nhanDe: "XÁC THỰC EMAIL ĐĂNG KÝ",
                tieuDeChinh: "Chào mừng bạn đến với FashionStore",
                noiDungHtml: $@"
<p style=""margin:0 0 14px;color:#0A0A0A;font-size:15px;line-height:1.6;"">
  Bạn đang thực hiện đăng ký tài khoản tại <strong>FashionStore</strong> bằng địa chỉ email <strong>{Encode(emailNhan)}</strong>.
</p>
<p style=""margin:0 0 18px;color:#0A0A0A;font-size:15px;line-height:1.6;"">
  Vui lòng nhập mã OTP gồm 6 chữ số dưới đây để xác thực địa chỉ email này là có thật và hoàn tất tạo tài khoản:
</p>
{TaoKhoiOtpHtml(maOtp, soPhutHetHan)}
<p style=""margin:18px 0 0;color:#475569;font-size:13px;line-height:1.6;"">
  Nếu bạn không thực hiện yêu cầu đăng ký này, hãy bỏ qua email. Tuyệt đối không chia sẻ mã OTP cho bất kỳ ai.
</p>");

            await GuiEmailBatBuocAsync(emailNhan, tieuDe, noiDung, cancellationToken);
        }

        // =====================================================
        // 2. OTP QUEN MAT KHAU
        // =====================================================

        public async Task GuiEmailOtpQuenMatKhauAsync(
            string emailNhan,
            string? hoTen,
            string maOtp,
            int soPhutHetHan,
            CancellationToken cancellationToken)
        {
            string tenHienThi = string.IsNullOrWhiteSpace(hoTen)
                ? Encode(emailNhan)
                : Encode(hoTen.Trim());

            string tieuDe = $"[FashionStore] Mã OTP đặt lại mật khẩu: {maOtp}";
            string noiDung = TaoKhungHtml(
                nhanDe: "KHÔI PHỤC MẬT KHẨU",
                tieuDeChinh: "Yêu cầu đặt lại mật khẩu tài khoản",
                noiDungHtml: $@"
<p style=""margin:0 0 14px;color:#0A0A0A;font-size:15px;line-height:1.6;"">
  Xin chào <strong>{tenHienThi}</strong>,
</p>
<p style=""margin:0 0 18px;color:#0A0A0A;font-size:15px;line-height:1.6;"">
  Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản <strong>{Encode(emailNhan)}</strong>. Hãy dùng mã OTP bên dưới để xác thực và tạo mật khẩu mới:
</p>
{TaoKhoiOtpHtml(maOtp, soPhutHetHan)}
<p style=""margin:18px 0 0;color:#475569;font-size:13px;line-height:1.6;"">
  Nếu không phải bạn yêu cầu, vui lòng bỏ qua email này — mật khẩu hiện tại của bạn vẫn an toàn.
</p>");

            await GuiEmailBatBuocAsync(emailNhan, tieuDe, noiDung, cancellationToken);
        }

        // =====================================================
        // 3. DON HANG MOI (KHONG NEM LOI RA NGOAI)
        // =====================================================

        public async Task GuiEmailDonHangMoiAsync(
            ThongBaoEmailDonHangDto thongTin,
            CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(thongTin.EmailNhan))
            {
                return;
            }

            try
            {
                string tenKhach = string.IsNullOrWhiteSpace(thongTin.TenKhachHang)
                    ? Encode(thongTin.TenNguoiNhan)
                    : Encode(thongTin.TenKhachHang);

                string ghiChuHtml = string.IsNullOrWhiteSpace(thongTin.GhiChuKhachHang)
                    ? ""
                    : $@"<p style=""margin:8px 0 0;color:#475569;font-size:13px;""><strong>Ghi chú:</strong> {Encode(thongTin.GhiChuKhachHang)}</p>";

                string linkButtonHtml = TaoNutLinkDonHangHtml(
                    TaoLinkDonHang(thongTin.DonHangId),
                    mauNen: "#C94D14",
                    mauChu: "#FFFFFF",
                    nhanNut: "Theo dõi đơn hàng");

                string tieuDe = $"[FashionStore] Đặt hàng thành công #{thongTin.MaDonHang}";
                string noiDung = TaoKhungHtml(
                    nhanDe: "XÁC NHẬN ĐƠN HÀNG",
                    tieuDeChinh: $"Đơn hàng #{Encode(thongTin.MaDonHang)} đã được ghi nhận",
                    noiDungHtml: $@"
<p style=""margin:0 0 14px;color:#0A0A0A;font-size:15px;line-height:1.6;"">
  Xin chào <strong>{tenKhach}</strong>,
</p>
<p style=""margin:0 0 18px;color:#0A0A0A;font-size:15px;line-height:1.6;"">
  Cảm ơn bạn đã mua sắm tại <strong>FashionStore</strong>! Đơn hàng <strong>#{Encode(thongTin.MaDonHang)}</strong> của bạn đã được tạo thành công vào lúc {DinhDangThoiGian(thongTin.NgayTao)}.
</p>

<table role=""presentation"" width=""100%"" cellpadding=""0"" cellspacing=""0"" style=""background-color:#F6F7DF;border:1px solid #D8DCBC;border-radius:12px;margin-bottom:18px;"">
  <tr>
    <td style=""padding:14px 16px;font-size:13px;line-height:1.7;color:#0A0A0A;"">
      <div><strong>Trạng thái đơn hàng:</strong> {Encode(NhanTrangThaiDon(thongTin.TrangThai))}</div>
      <div><strong>Phương thức thanh toán:</strong> {Encode(NhanPhuongThucThanhToan(thongTin.PhuongThucThanhToan))} ({Encode(NhanTrangThaiThanhToan(thongTin.TrangThaiThanhToan))})</div>
      <div><strong>Người nhận:</strong> {Encode(thongTin.TenNguoiNhan)} &bull; {Encode(thongTin.SoDienThoaiNhan)}</div>
      <div><strong>Địa chỉ giao hàng:</strong> {Encode(thongTin.DiaChiDayDu)}</div>
      {ghiChuHtml}
    </td>
  </tr>
</table>

<table role=""presentation"" width=""100%"" cellpadding=""0"" cellspacing=""0"" style=""border-collapse:collapse;"">
  <thead>
    <tr style=""background-color:#162A45;color:#F6F7DF;"">
      <th align=""left"" style=""padding:10px 8px;font-size:12px;text-transform:uppercase;letter-spacing:0.5px;"">Sản phẩm</th>
      <th align=""center"" style=""padding:10px 8px;font-size:12px;text-transform:uppercase;letter-spacing:0.5px;"">SL</th>
      <th align=""right"" style=""padding:10px 8px;font-size:12px;text-transform:uppercase;letter-spacing:0.5px;"">Thành tiền</th>
    </tr>
  </thead>
  <tbody>
    {TaoDongSanPhamHtml(thongTin.ChiTiets)}
  </tbody>
</table>

<table role=""presentation"" width=""100%"" cellpadding=""0"" cellspacing=""0"" style=""margin-top:14px;border-top:2px solid #162A45;padding-top:10px;"">
  <tr>
    <td style=""padding:4px 0;font-size:13px;color:#475569;"">Tạm tính tiền hàng</td>
    <td align=""right"" style=""padding:4px 0;font-size:13px;color:#0A0A0A;"">{DinhDangTien(thongTin.TongTienHang)}</td>
  </tr>
  <tr>
    <td style=""padding:4px 0;font-size:13px;color:#475569;"">Giảm giá</td>
    <td align=""right"" style=""padding:4px 0;font-size:13px;color:#C94D14;"">-{DinhDangTien(thongTin.TienGiamGia)}</td>
  </tr>
  <tr>
    <td style=""padding:4px 0;font-size:13px;color:#475569;"">Phí vận chuyển</td>
    <td align=""right"" style=""padding:4px 0;font-size:13px;color:#0A0A0A;"">{DinhDangTien(thongTin.PhiVanChuyen)}</td>
  </tr>
  <tr>
    <td style=""padding:10px 0 0;font-size:16px;font-weight:700;color:#162A45;"">Tổng thanh toán</td>
    <td align=""right"" style=""padding:10px 0 0;font-size:18px;font-weight:700;color:#C94D14;"">{DinhDangTien(thongTin.TongThanhToan)}</td>
  </tr>
</table>

{linkButtonHtml}
<p style=""margin:20px 0 0;color:#475569;font-size:13px;line-height:1.6;"">
  Chúng tôi sẽ gửi email cập nhật cho bạn mỗi khi trạng thái đơn hàng thay đổi cho đến khi giao hàng thành công.
</p>");

                await GuiEmailThuongAsync(thongTin.EmailNhan, tieuDe, noiDung, cancellationToken);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(
                    ex,
                    "Không thể gửi email xác nhận đơn hàng mới {MaDonHang} tới {Email}.",
                    thongTin.MaDonHang,
                    thongTin.EmailNhan);
            }
        }

        // =====================================================
        // 4. CAP NHAT TRANG THAI DON HANG (KHONG NEM LOI RA NGOAI)
        // =====================================================

        public async Task GuiEmailCapNhatDonHangAsync(
            ThongBaoEmailCapNhatDonHangDto thongTin,
            CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(thongTin.EmailNhan))
            {
                return;
            }

            try
            {
                (string tieuDeEmail, string nhanDe, string tieuDeChinh, string moTa) =
                    XayDungThongDiepCapNhat(thongTin);

                string tenKhach = string.IsNullOrWhiteSpace(thongTin.TenKhachHang)
                    ? "bạn"
                    : Encode(thongTin.TenKhachHang);

                string linkButtonHtml = TaoNutLinkDonHangHtml(
                    TaoLinkDonHang(thongTin.DonHangId),
                    mauNen: "#162A45",
                    mauChu: "#F6F7DF",
                    nhanNut: "Xem chi tiết đơn hàng");

                string noiDung = TaoKhungHtml(
                    nhanDe: nhanDe,
                    tieuDeChinh: tieuDeChinh,
                    noiDungHtml: $@"
<p style=""margin:0 0 14px;color:#0A0A0A;font-size:15px;line-height:1.6;"">
  Xin chào <strong>{tenKhach}</strong>,
</p>
<p style=""margin:0 0 18px;color:#0A0A0A;font-size:15px;line-height:1.6;"">
  {Encode(moTa)}
</p>
<table role=""presentation"" width=""100%"" cellpadding=""0"" cellspacing=""0"" style=""background-color:#F6F7DF;border:1px solid #D8DCBC;border-radius:12px;"">
  <tr>
    <td style=""padding:16px;font-size:14px;line-height:1.8;color:#0A0A0A;"">
      {TaoChiTietCapNhatHtml(thongTin)}
    </td>
  </tr>
</table>
{linkButtonHtml}");

                await GuiEmailThuongAsync(thongTin.EmailNhan, tieuDeEmail, noiDung, cancellationToken);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(
                    ex,
                    "Không thể gửi email cập nhật đơn hàng {MaDonHang} ({SuKien}) tới {Email}.",
                    thongTin.MaDonHang,
                    thongTin.SuKien,
                    thongTin.EmailNhan);
            }
        }

        // =====================================================
        // GUI EMAIL QUA PROVIDER (SMTP / BREVO / RESEND)
        // =====================================================

        private async Task GuiEmailBatBuocAsync(
            string emailNhan,
            string tieuDe,
            string noiDungHtml,
            CancellationToken cancellationToken)
        {
            try
            {
                await GuiQuaProviderAsync(emailNhan, tieuDe, noiDungHtml, cancellationToken);
            }
            catch (AuthServiceException)
            {
                throw;
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Lỗi gửi email OTP tới {Email} qua provider {Provider}.",
                    emailNhan,
                    _options.Provider);

                throw new AuthServiceException(
                    503,
                    "Không thể gửi email xác thực lúc này. Vui lòng kiểm tra cấu hình email hoặc thử lại sau.");
            }
        }

        private async Task GuiEmailThuongAsync(
            string emailNhan,
            string tieuDe,
            string noiDungHtml,
            CancellationToken cancellationToken)
        {
            if (!CoTheGuiEmail())
            {
                _logger.LogInformation(
                    "Bỏ qua gửi email đơn hàng tới {Email} vì chưa cấu hình EmailOptions.",
                    emailNhan);
                return;
            }

            await GuiQuaProviderAsync(emailNhan, tieuDe, noiDungHtml, cancellationToken);
        }

        private bool CoTheGuiEmail()
        {
            string provider = (_options.Provider ?? "Smtp").Trim();
            if (provider.Equals("Brevo", StringComparison.OrdinalIgnoreCase) ||
                provider.Equals("Resend", StringComparison.OrdinalIgnoreCase))
            {
                return !string.IsNullOrWhiteSpace(_options.ApiKey) &&
                       !string.IsNullOrWhiteSpace(LayEmailNguoiGui());
            }

            return !string.IsNullOrWhiteSpace(_options.Host) &&
                   !string.IsNullOrWhiteSpace(_options.Username) &&
                   !string.IsNullOrWhiteSpace(_options.Password);
        }

        private string LayEmailNguoiGui()
        {
            return !string.IsNullOrWhiteSpace(_options.FromEmail)
                ? _options.FromEmail.Trim()
                : (_options.Username ?? string.Empty).Trim();
        }

        private async Task GuiQuaProviderAsync(
            string emailNhan,
            string tieuDe,
            string noiDungHtml,
            CancellationToken cancellationToken)
        {
            string provider = (_options.Provider ?? "Smtp").Trim();
            string fromEmail = LayEmailNguoiGui();
            string fromName = string.IsNullOrWhiteSpace(_options.FromName)
                ? "FashionStore"
                : _options.FromName.Trim();

            if (!CoTheGuiEmail())
            {
                throw new InvalidOperationException(
                    "Chưa cấu hình đầy đủ thông tin gửi email (Email:Username / Email:Password hoặc Email:ApiKey).");
            }

            if (provider.Equals("Brevo", StringComparison.OrdinalIgnoreCase))
            {
                await GuiQuaHttpApiAsync(
                    "https://api.brevo.com/v3/smtp/email",
                    request =>
                    {
                        request.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
                        request.Headers.Add("api-key", _options.ApiKey.Trim());
                    },
                    new
                    {
                        sender = new { name = fromName, email = fromEmail },
                        to = new[] { new { email = emailNhan } },
                        subject = tieuDe,
                        htmlContent = noiDungHtml
                    },
                    "Brevo",
                    cancellationToken);
                return;
            }

            if (provider.Equals("Resend", StringComparison.OrdinalIgnoreCase))
            {
                await GuiQuaHttpApiAsync(
                    "https://api.resend.com/emails",
                    request =>
                    {
                        request.Headers.Authorization =
                            new AuthenticationHeaderValue("Bearer", _options.ApiKey.Trim());
                    },
                    new
                    {
                        from = $"{fromName} <{fromEmail}>",
                        to = new[] { emailNhan },
                        subject = tieuDe,
                        html = noiDungHtml
                    },
                    "Resend",
                    cancellationToken);
                return;
            }

            await GuiQuaSmtpAsync(fromEmail, fromName, emailNhan, tieuDe, noiDungHtml, cancellationToken);
        }

        private async Task GuiQuaHttpApiAsync(
            string url,
            Action<HttpRequestMessage> cauHinhHeader,
            object payload,
            string tenProvider,
            CancellationToken cancellationToken)
        {
            using var cts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
            cts.CancelAfter(HttpTimeout);

            using var request = new HttpRequestMessage(HttpMethod.Post, url);
            cauHinhHeader(request);
            request.Content = JsonContent.Create(payload);

            using var response = await _httpClient.SendAsync(request, cts.Token);
            if (!response.IsSuccessStatusCode)
            {
                string body = await response.Content.ReadAsStringAsync(cts.Token);
                throw new InvalidOperationException(
                    $"{tenProvider} API trả về {(int)response.StatusCode}: {body}");
            }
        }

        private async Task GuiQuaSmtpAsync(
            string fromEmail,
            string fromName,
            string emailNhan,
            string tieuDe,
            string noiDungHtml,
            CancellationToken cancellationToken)
        {
            // Default: SMTP (Gmail smtp.gmail.com:587 với App Password)
            using var message = new MailMessage
            {
                From = new MailAddress(fromEmail, fromName, Encoding.UTF8),
                Subject = tieuDe,
                SubjectEncoding = Encoding.UTF8,
                Body = noiDungHtml,
                BodyEncoding = Encoding.UTF8,
                IsBodyHtml = true
            };
            message.To.Add(new MailAddress(emailNhan));

            using var smtpClient = new SmtpClient(_options.Host.Trim(), _options.Port > 0 ? _options.Port : 587)
            {
                EnableSsl = _options.EnableSsl,
                DeliveryMethod = SmtpDeliveryMethod.Network,
                UseDefaultCredentials = false,
                Credentials = new NetworkCredential(_options.Username.Trim(), _options.Password),
                Timeout = 15000
            };

            await smtpClient.SendMailAsync(message, cancellationToken);
        }

        // =====================================================
        // HTML & MAPPING HELPERS
        // =====================================================

        private string TaoLinkDonHang(Guid donHangId)
        {
            if (string.IsNullOrWhiteSpace(_options.FrontendBaseUrl) || donHangId == Guid.Empty)
            {
                return string.Empty;
            }

            return $"{_options.FrontendBaseUrl.TrimEnd('/')}/don-hang/{donHangId}";
        }

        private static string TaoNutLinkDonHangHtml(
            string linkDonHang,
            string mauNen,
            string mauChu,
            string nhanNut)
        {
            if (string.IsNullOrWhiteSpace(linkDonHang))
            {
                return "";
            }

            return $@"
<div style=""margin-top:24px;text-align:center;"">
  <a href=""{Encode(linkDonHang)}"" style=""display:inline-block;background-color:{mauNen};color:{mauChu};text-decoration:none;font-weight:700;font-size:14px;padding:12px 26px;border-radius:999px;"">
    {nhanNut}
  </a>
</div>";
        }

        private static string TaoDongSanPhamHtml(IEnumerable<ThongBaoEmailSanPhamDto> chiTiets)
        {
            var sbRows = new StringBuilder();
            foreach (var item in chiTiets)
            {
                string phanLoai = string.Join(" / ", new[]
                {
                    item.TenMauSac,
                    item.TenKichCo
                }.Where(x => !string.IsNullOrWhiteSpace(x)));

                string tenVaPhanLoai = string.IsNullOrWhiteSpace(phanLoai)
                    ? Encode(item.TenSanPham)
                    : $"{Encode(item.TenSanPham)}<br/><span style=\"font-size:12px;color:#475569;\">{Encode(phanLoai)}</span>";

                sbRows.Append($@"
<tr>
  <td style=""padding:10px 8px;border-bottom:1px solid #E5E7CE;color:#0A0A0A;font-size:14px;"">{tenVaPhanLoai}</td>
  <td style=""padding:10px 8px;border-bottom:1px solid #E5E7CE;text-align:center;color:#0A0A0A;font-size:14px;"">{item.SoLuong}</td>
  <td style=""padding:10px 8px;border-bottom:1px solid #E5E7CE;text-align:right;color:#0A0A0A;font-size:14px;font-weight:600;"">{DinhDangTien(item.ThanhTien)}</td>
</tr>");
            }

            return sbRows.ToString();
        }

        private static string TaoChiTietCapNhatHtml(ThongBaoEmailCapNhatDonHangDto thongTin)
        {
            var sbChiTiet = new StringBuilder();
            sbChiTiet.Append($@"<div><strong>Mã đơn hàng:</strong> #{Encode(thongTin.MaDonHang)}</div>");
            sbChiTiet.Append($@"<div><strong>Trạng thái đơn hàng:</strong> {Encode(NhanTrangThaiDon(thongTin.TrangThaiDonHang))}</div>");

            if (!string.IsNullOrWhiteSpace(thongTin.TrangThaiVanChuyen))
            {
                sbChiTiet.Append($@"<div><strong>Trạng thái vận chuyển:</strong> {Encode(NhanTrangThaiVanChuyen(thongTin.TrangThaiVanChuyen))}</div>");
            }

            sbChiTiet.Append($@"<div><strong>Thanh toán:</strong> {Encode(NhanTrangThaiThanhToan(thongTin.TrangThaiThanhToan))} &bull; {DinhDangTien(thongTin.TongThanhToan)}</div>");

            if (!string.IsNullOrWhiteSpace(thongTin.DonViVanChuyen))
            {
                sbChiTiet.Append($@"<div><strong>Đơn vị vận chuyển:</strong> {Encode(thongTin.DonViVanChuyen)}</div>");
            }

            if (!string.IsNullOrWhiteSpace(thongTin.MaVanDon))
            {
                sbChiTiet.Append($@"<div><strong>Mã vận đơn:</strong> <span style=""font-family:monospace;font-weight:700;color:#C94D14;"">{Encode(thongTin.MaVanDon)}</span></div>");
            }

            if (!string.IsNullOrWhiteSpace(thongTin.MaGiaoDichNganHang))
            {
                sbChiTiet.Append($@"<div><strong>Mã giao dịch:</strong> <span style=""font-family:monospace;"">{Encode(thongTin.MaGiaoDichNganHang)}</span></div>");
            }

            sbChiTiet.Append($@"<div><strong>Thời gian cập nhật:</strong> {DinhDangThoiGian(thongTin.ThoiDiem)}</div>");

            if (!string.IsNullOrWhiteSpace(thongTin.GhiChu))
            {
                sbChiTiet.Append($@"<div style=""margin-top:6px;padding-top:6px;border-top:1px dashed #CBD5B1;""><strong>Ghi chú:</strong> {Encode(thongTin.GhiChu)}</div>");
            }

            return sbChiTiet.ToString();
        }

        private static string TaoKhoiOtpHtml(string maOtp, int soPhutHetHan)
        {
            return $@"
<div style=""margin:12px 0;padding:20px;background-color:#F6F7DF;border:2px dashed #C94D14;border-radius:14px;text-align:center;"">
  <div style=""font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#162A45;margin-bottom:8px;"">
    MÃ XÁC THỰC OTP (HIỆU LỰC {soPhutHetHan} PHÚT)
  </div>
  <div style=""font-family:'Courier New',Courier,monospace;font-size:34px;font-weight:800;letter-spacing:8px;color:#C94D14;"">
    {Encode(maOtp)}
  </div>
</div>";
        }

        private static string TaoKhungHtml(string nhanDe, string tieuDeChinh, string noiDungHtml)
        {
            return $@"<!DOCTYPE html>
<html lang=""vi"">
<head>
  <meta charset=""utf-8"" />
  <meta name=""viewport"" content=""width=device-width,initial-scale=1"" />
</head>
<body style=""margin:0;padding:24px 12px;background-color:#F6F7DF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;"">
  <table role=""presentation"" width=""100%"" cellpadding=""0"" cellspacing=""0"">
    <tr>
      <td align=""center"">
        <table role=""presentation"" width=""600"" cellpadding=""0"" cellspacing=""0"" style=""max-width:600px;width:100%;background-color:#FFFFFF;border-radius:18px;overflow:hidden;border:1px solid #D8DCBC;"">
          <tr>
            <td style=""background-color:#162A45;padding:24px 28px;"">
              <div style=""font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#F47C2C;"">
                {Encode(nhanDe)}
              </div>
              <div style=""margin-top:6px;font-size:22px;font-weight:800;color:#F6F7DF;letter-spacing:-0.3px;"">
                FASHION<span style=""color:#F47C2C;"">STORE</span>
              </div>
              <div style=""margin-top:10px;font-size:17px;font-weight:700;color:#FFFFFF;"">
                {Encode(tieuDeChinh)}
              </div>
            </td>
          </tr>
          <tr>
            <td style=""padding:26px 28px;"">
              {noiDungHtml}
            </td>
          </tr>
          <tr>
            <td style=""background-color:#F6F7DF;padding:16px 28px;border-top:1px solid #E5E7CE;text-align:center;font-size:12px;color:#475569;"">
              © 2026 FashionStore &bull; Email tự động, vui lòng giữ làm thông tin đối chiếu.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>";
        }

        private static (string TieuDeEmail, string NhanDe, string TieuDeChinh, string MoTa)
            XayDungThongDiepCapNhat(ThongBaoEmailCapNhatDonHangDto info)
        {
            string ma = info.MaDonHang;

            if (info.SuKien == "xac_nhan_thanh_toan")
            {
                return (
                    $"[FashionStore] Đã xác nhận thanh toán đơn #{ma}",
                    "THANH TOÁN THÀNH CÔNG",
                    $"Đơn hàng #{ma} đã được xác nhận thanh toán",
                    "Chúng tôi đã nhận được khoản thanh toán chuyển khoản cho đơn hàng của bạn. Đơn hàng sẽ sớm được chuẩn bị và bàn giao cho đơn vị vận chuyển.");
            }

            if (info.SuKien == "giao_thanh_cong_cod" ||
                string.Equals(info.TrangThaiDonHang, "da_giao", StringComparison.OrdinalIgnoreCase) ||
                string.Equals(info.TrangThaiVanChuyen, "da_giao", StringComparison.OrdinalIgnoreCase))
            {
                return (
                    $"[FashionStore] Giao hàng thành công đơn #{ma}",
                    "GIAO HÀNG THÀNH CÔNG",
                    $"Đơn hàng #{ma} đã được giao thành công!",
                    "Kiện hàng của bạn đã được giao thành công. Cảm ơn bạn đã tin tưởng và lựa chọn FashionStore — chúc bạn có trải nghiệm thật ưng ý với sản phẩm!");
            }

            if (info.SuKien == "admin_huy_don" || info.SuKien == "khach_huy_don" ||
                string.Equals(info.TrangThaiDonHang, "da_huy", StringComparison.OrdinalIgnoreCase))
            {
                string nguoiHuy = info.SuKien == "admin_huy_don"
                    ? "Quản trị viên đã cập nhật hủy đơn hàng"
                    : "Yêu cầu hủy đơn hàng của bạn đã được xác nhận";

                return (
                    $"[FashionStore] Đơn hàng #{ma} đã được hủy",
                    "THÔNG BÁO HỦY ĐƠN",
                    $"Đơn hàng #{ma} đã chuyển sang trạng thái Đã hủy",
                    $"{nguoiHuy}. Nếu cần hỗ trợ đặt lại sản phẩm hoặc kiểm tra thanh toán, bạn hãy liên hệ với FashionStore nhé.");
            }

            if (info.SuKien == "van_chuyen")
            {
                return info.TrangThaiVanChuyen switch
                {
                    "da_lay_hang" => (
                        $"[FashionStore] Đơn #{ma} đã bàn giao vận chuyển",
                        "ĐÃ BÀN GIAO VẬN CHUYỂN",
                        $"Đơn hàng #{ma} đã được lấy hàng",
                        "Đơn vị vận chuyển đã tiếp nhận kiện hàng của bạn và đang chuẩn bị trung chuyển."),
                    "dang_giao" => (
                        $"[FashionStore] Đơn #{ma} đang trên đường giao đến bạn",
                        "ĐANG GIAO HÀNG",
                        $"Đơn hàng #{ma} đang được giao",
                        "Shipper đang trên đường giao đơn hàng đến địa chỉ của bạn. Vui lòng chú ý điện thoại để nhận hàng thuận tiện nhé."),
                    "giao_that_bai" => (
                        $"[FashionStore] Cập nhật giao hàng đơn #{ma}",
                        "GIAO HÀNG CHƯA THÀNH CÔNG",
                        $"Lần giao hàng cho đơn #{ma} chưa thành công",
                        "Đơn vị vận chuyển chưa thể giao kiện hàng trong lần giao vừa qua. Vui lòng giữ liên lạc hoặc kiểm tra chi tiết đơn hàng để sắp xếp giao lại."),
                    _ => (
                        $"[FashionStore] Cập nhật vận chuyển đơn #{ma}",
                        "CẬP NHẬT VẬN CHUYỂN",
                        $"Cập nhật tiến độ giao hàng #{ma}",
                        "Thông tin vận chuyển cho đơn hàng của bạn vừa được quản trị viên cập nhật.")
                };
            }

            return info.TrangThaiDonHang switch
            {
                "da_xac_nhan" => (
                    $"[FashionStore] Đơn hàng #{ma} đã được xác nhận",
                    "ĐÃ XÁC NHẬN ĐƠN HÀNG",
                    $"Đơn hàng #{ma} đã được xác nhận",
                    "Quản trị viên đã xác nhận đơn hàng của bạn và sẽ chuyển sang khâu đóng gói ngay sau đây."),
                "dang_chuan_bi" => (
                    $"[FashionStore] Đơn hàng #{ma} đang được chuẩn bị",
                    "ĐANG CHUẨN BỊ HÀNG",
                    $"Đơn hàng #{ma} đang được đóng gói",
                    "FashionStore đang kiểm tra chất lượng và đóng gói cẩn thận sản phẩm trong đơn hàng của bạn."),
                "dang_giao" => (
                    $"[FashionStore] Đơn hàng #{ma} đang giao đến bạn",
                    "ĐANG GIAO HÀNG",
                    $"Đơn hàng #{ma} đang trên đường giao",
                    "Đơn hàng của bạn đang trên đường vận chuyển đến địa chỉ nhận hàng."),
                _ => (
                    $"[FashionStore] Cập nhật trạng thái đơn #{ma}",
                    "CẬP NHẬT ĐƠN HÀNG",
                    $"Đơn hàng #{ma}: {NhanTrangThaiDon(info.TrangThaiDonHang)}",
                    "Trạng thái đơn hàng của bạn vừa được cập nhật.")
            };
        }

        private static string NhanTrangThaiDon(string? code) => code switch
        {
            "cho_xac_nhan" => "Chờ xác nhận",
            "da_xac_nhan" => "Đã xác nhận",
            "dang_chuan_bi" => "Đang chuẩn bị hàng",
            "dang_giao" => "Đang giao hàng",
            "da_giao" => "Giao hàng thành công",
            "da_huy" => "Đã hủy",
            _ => code ?? "Đang xử lý"
        };

        private static string NhanTrangThaiVanChuyen(string? code) => code switch
        {
            "cho_xu_ly" => "Chờ lấy hàng",
            "da_lay_hang" => "Đã lấy hàng",
            "dang_giao" => "Đang giao hàng",
            "giao_that_bai" => "Giao chưa thành công",
            "da_giao" => "Đã giao thành công",
            _ => code ?? "Đang xử lý"
        };

        private static string NhanTrangThaiThanhToan(string? code) => code switch
        {
            "cho_thanh_toan" => "Chờ thanh toán",
            "da_thanh_toan" => "Đã thanh toán",
            "da_hoan_tien" => "Đã hoàn tiền",
            _ => code ?? "Chờ xử lý"
        };

        private static string NhanPhuongThucThanhToan(string? code) => code switch
        {
            "cod" => "Thanh toán khi nhận hàng (COD)",
            "chuyen_khoan" => "Chuyển khoản ngân hàng (VietQR)",
            _ => code ?? "Thanh toán"
        };

        private static string DinhDangTien(decimal soTien) =>
            $"{soTien.ToString("#,##0", ViCulture)} ₫";

        private static string DinhDangThoiGian(DateTimeOffset utcTime) =>
            utcTime.ToOffset(TimeSpan.FromHours(7)).ToString("HH:mm 'ngày' dd/MM/yyyy", ViCulture);

        private static string Encode(string? input) =>
            WebUtility.HtmlEncode(input ?? string.Empty);
    }
}
