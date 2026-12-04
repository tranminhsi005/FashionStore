namespace FashionStore.API.DTOs.Payments
{
    public class XacNhanChuyenKhoanResponseDto
    {
        public Guid DonHangId { get; set; }
        public string MaDonHang { get; set; } = string.Empty;
        public string TrangThaiDonHang { get; set; } = string.Empty;
        public string TrangThaiThanhToan { get; set; } = string.Empty;
        public string TrangThaiGiaoDich { get; set; } = string.Empty;
        public string PhuongThucThanhToan { get; set; } = string.Empty;
        public decimal SoTienDaNhan { get; set; }
        public string? MaGiaoDichNganHang { get; set; }
        public DateTimeOffset? ThoiDiemThanhToan { get; set; }
        public bool DaXacNhanTruocDo { get; set; }
    }
}
