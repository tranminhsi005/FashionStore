using FashionStore.API.Data;
using FashionStore.API.DTOs.Email;
using FashionStore.API.DTOs.Orders;
using FashionStore.API.Interfaces;
using FashionStore.API.Models.Entities;
using Microsoft.EntityFrameworkCore;

namespace FashionStore.API.Helpers
{
    public static class OrderHelper
    {
        public static readonly string[] TrangThaiDonHopLe =
        {
            "cho_xac_nhan",
            "da_xac_nhan",
            "dang_chuan_bi",
            "dang_giao",
            "da_giao",
            "da_huy"
        };

        public static string? ChuanHoaVaKiemTraTrangThaiLoc(
            string? trangThai,
            Func<string, Exception> taoLoi)
        {
            if (string.IsNullOrWhiteSpace(trangThai))
            {
                return null;
            }

            string trangThaiChuanHoa = trangThai.Trim().ToLowerInvariant();
            if (!TrangThaiDonHopLe.Contains(trangThaiChuanHoa))
            {
                throw taoLoi("Trạng thái đơn hàng không hợp lệ.");
            }

            return trangThaiChuanHoa;
        }

        public static List<DonHangChiTietResponseDto> MapChiTietDonHangs(
            IEnumerable<ChiTietDonHang> danhSachChiTiet)
        {
            return danhSachChiTiet
                .Select(x => new DonHangChiTietResponseDto
                {
                    Id = x.Id,
                    SanPhamId = x.SanPhamId,
                    BienTheSanPhamId = x.BienTheSanPhamId,
                    TenSanPham = x.TenSanPham,
                    Sku = x.Sku,
                    TenKichCo = x.TenKichCo,
                    TenMauSac = x.TenMauSac,
                    SoLuong = x.SoLuong,
                    DonGia = x.DonGia,
                    TienGiamGia = x.TienGiamGia,
                    ThanhTien = x.ThanhTien
                })
                .ToList();
        }

        public static List<LichSuDonHangResponseDto> MapLichSuTrangThai(
            IEnumerable<LichSuTrangThaiDonHang> lichSu)
        {
            return lichSu
                .OrderBy(x => x.NgayTao)
                .Select(x => new LichSuDonHangResponseDto
                {
                    TrangThaiCu = x.TrangThaiCu,
                    TrangThaiMoi = x.TrangThaiMoi,
                    GhiChu = x.GhiChu,
                    NgayTao = x.NgayTao
                })
                .ToList();
        }

        public static async Task GuiEmailCapNhatAnToanAsync(
            IEmailService? emailService,
            ILogger? logger,
            ThongBaoEmailCapNhatDonHangDto dto)
        {
            if (emailService == null || string.IsNullOrWhiteSpace(dto.EmailNhan))
            {
                return;
            }

            try
            {
                await emailService.GuiEmailCapNhatDonHangAsync(dto, CancellationToken.None);
            }
            catch (Exception emailEx)
            {
                logger?.LogWarning(
                    emailEx,
                    "Lỗi không chặn luồng khi gửi email {SuKien} cho đơn {MaDonHang}.",
                    dto.SuKien,
                    dto.MaDonHang);
            }
        }

        public static async Task GuiEmailCapNhatTuDonHangAsync(
            AppDbContext context,
            IEmailService? emailService,
            ILogger? logger,
            DonHang donHang,
            string suKien,
            string? trangThaiVanChuyen,
            string? donViVanChuyen,
            string? maVanDon,
            string? maGiaoDichNganHang,
            string? ghiChu,
            DateTimeOffset thoiDiem)
        {
            if (emailService == null)
            {
                return;
            }

            try
            {
                var thongTinKhach = await context.NguoiDungs
                    .AsNoTracking()
                    .Where(x => x.Id == donHang.NguoiDungId)
                    .Select(x => new { x.Email, x.HoTen })
                    .FirstOrDefaultAsync(CancellationToken.None);

                if (thongTinKhach == null || string.IsNullOrWhiteSpace(thongTinKhach.Email))
                {
                    return;
                }

                await emailService.GuiEmailCapNhatDonHangAsync(
                    new ThongBaoEmailCapNhatDonHangDto
                    {
                        DonHangId = donHang.Id,
                        EmailNhan = thongTinKhach.Email,
                        TenKhachHang = thongTinKhach.HoTen,
                        MaDonHang = donHang.MaDonHang,
                        SuKien = suKien,
                        TrangThaiDonHang = donHang.TrangThai,
                        TrangThaiThanhToan = donHang.TrangThaiThanhToan,
                        TrangThaiVanChuyen = trangThaiVanChuyen,
                        PhuongThucThanhToan = donHang.PhuongThucThanhToan,
                        TongThanhToan = donHang.TongThanhToan,
                        DonViVanChuyen = donViVanChuyen,
                        MaVanDon = maVanDon,
                        MaGiaoDichNganHang = maGiaoDichNganHang,
                        GhiChu = string.IsNullOrWhiteSpace(ghiChu) ? null : ghiChu.Trim(),
                        ThoiDiem = thoiDiem
                    },
                    CancellationToken.None);
            }
            catch (Exception emailEx)
            {
                logger?.LogWarning(
                    emailEx,
                    "Lỗi không chặn luồng khi gửi email {SuKien} cho đơn {MaDonHang}.",
                    suKien,
                    donHang.MaDonHang);
            }
        }
    }
}
