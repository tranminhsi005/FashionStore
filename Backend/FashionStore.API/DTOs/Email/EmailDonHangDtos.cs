namespace FashionStore.API.DTOs.Email
{
    public class ThongBaoEmailSanPhamDto
    {
        public string TenSanPham { get; set; } = string.Empty;

        public string? TenKichCo { get; set; }

        public string? TenMauSac { get; set; }

        public int SoLuong { get; set; }

        public decimal DonGia { get; set; }

        public decimal ThanhTien { get; set; }
    }

    public class ThongBaoEmailDonHangDto
    {
        public Guid DonHangId { get; set; }

        public string EmailNhan { get; set; } = string.Empty;

        public string TenKhachHang { get; set; } = string.Empty;

        public string MaDonHang { get; set; } = string.Empty;

        public string PhuongThucThanhToan { get; set; } = string.Empty;

        public string TrangThai { get; set; } = string.Empty;

        public string TrangThaiThanhToan { get; set; } = string.Empty;

        public decimal TongTienHang { get; set; }

        public decimal TienGiamGia { get; set; }

        public decimal PhiVanChuyen { get; set; }

        public decimal TongThanhToan { get; set; }

        public string TenNguoiNhan { get; set; } = string.Empty;

        public string SoDienThoaiNhan { get; set; } = string.Empty;

        public string DiaChiDayDu { get; set; } = string.Empty;

        public string? GhiChuKhachHang { get; set; }

        public DateTimeOffset NgayTao { get; set; }

        public IReadOnlyList<ThongBaoEmailSanPhamDto> ChiTiets { get; set; }
            = Array.Empty<ThongBaoEmailSanPhamDto>();
    }

    public class ThongBaoEmailCapNhatDonHangDto
    {
        public Guid DonHangId { get; set; }

        public string EmailNhan { get; set; } = string.Empty;

        public string TenKhachHang { get; set; } = string.Empty;

        public string MaDonHang { get; set; } = string.Empty;

        public string SuKien { get; set; } = string.Empty;

        public string TrangThaiDonHang { get; set; } = string.Empty;

        public string TrangThaiThanhToan { get; set; } = string.Empty;

        public string? TrangThaiVanChuyen { get; set; }

        public string? PhuongThucThanhToan { get; set; }

        public decimal TongThanhToan { get; set; }

        public string? DonViVanChuyen { get; set; }

        public string? MaVanDon { get; set; }

        public string? MaGiaoDichNganHang { get; set; }

        public string? GhiChu { get; set; }

        public DateTimeOffset ThoiDiem { get; set; }
    }
}
