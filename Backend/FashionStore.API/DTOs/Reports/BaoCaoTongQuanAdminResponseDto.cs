namespace FashionStore.API.DTOs.Reports
{
    public class BaoCaoTongQuanAdminResponseDto
    {
        public string KyBaoCao { get; set; } = "thang";

        public string NhanKy { get; set; } = string.Empty;

        public DateTimeOffset TuNgay { get; set; }

        public DateTimeOffset DenNgay { get; set; }

        public int Nam { get; set; }

        public int Thang { get; set; }

        public string NgayThamChieu { get; set; } = string.Empty;

        public BaoCaoDonHangDto DonHang { get; set; } = new();

        public BaoCaoSanPhamDto SanPham { get; set; } = new();

        public BaoCaoTonKhoDto TonKho { get; set; } = new();
    }

    public class BaoCaoDonHangDto
    {
        public int TongSoDon { get; set; }

        public int DonHoanThanh { get; set; }

        public int DonDangXuLy { get; set; }

        public int DonDaHuy { get; set; }

        public decimal TongDoanhThu { get; set; }

        public decimal DoanhThuThucNhan { get; set; }

        public decimal GiaTriTrungBinhDon { get; set; }

        public decimal TyLeHuy { get; set; }

        public List<ThongKeTrangThaiDonDto> TheoTrangThai { get; set; } = new();

        public List<DiemBieuDoDonHangDto> BieuDoThoiGian { get; set; } = new();
    }

    public class ThongKeTrangThaiDonDto
    {
        public string TrangThai { get; set; } = string.Empty;

        public string Nhan { get; set; } = string.Empty;

        public int SoLuong { get; set; }

        public decimal TyLePhanTram { get; set; }
    }

    public class DiemBieuDoDonHangDto
    {
        public string Nhan { get; set; } = string.Empty;

        public int SoDon { get; set; }

        public decimal DoanhThu { get; set; }

        public int SoSanPhamBan { get; set; }
    }

    public class BaoCaoSanPhamDto
    {
        public int TongSanPhamHienCo { get; set; }

        public int SanPhamDangBan { get; set; }

        public int SanPhamMoiTrongKy { get; set; }

        public int TongSoLuongDaBan { get; set; }

        public int SoSanPhamCoPhatSinhBan { get; set; }

        public List<TopSanPhamBanChayDto> TopSanPhamBanChay { get; set; } = new();
    }

    public class TopSanPhamBanChayDto
    {
        public Guid? SanPhamId { get; set; }

        public string TenSanPham { get; set; } = string.Empty;

        public int SoLuongBan { get; set; }

        public decimal DoanhThu { get; set; }

        public int SoDonHang { get; set; }
    }

    public class BaoCaoTonKhoDto
    {
        public int TongBienThe { get; set; }

        public int TongSoLuongTonHienTai { get; set; }

        public int BienTheSapHetHang { get; set; }

        public int BienTheHetHang { get; set; }

        public int TongNhapTrongKy { get; set; }

        public int TongXuatBanTrongKy { get; set; }

        public int TongXuatThuCongTrongKy { get; set; }

        public int TongHoanHuyTrongKy { get; set; }

        public int TongDieuChinhTrongKy { get; set; }

        public List<DiemBieuDoTonKhoDto> BieuDoTonKho { get; set; } = new();

        public List<CanhBaoTonThapDto> CanhBaoTonThap { get; set; } = new();
    }

    public class DiemBieuDoTonKhoDto
    {
        public string Nhan { get; set; } = string.Empty;

        public int NhapKho { get; set; }

        public int XuatKho { get; set; }
    }

    public class CanhBaoTonThapDto
    {
        public Guid BienTheId { get; set; }

        public Guid SanPhamId { get; set; }

        public string TenSanPham { get; set; } = string.Empty;

        public string Sku { get; set; } = string.Empty;

        public string? TenKichCo { get; set; }

        public string? TenMauSac { get; set; }

        public int SoLuongTon { get; set; }
    }
}
