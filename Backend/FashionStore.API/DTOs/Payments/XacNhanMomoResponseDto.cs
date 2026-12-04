namespace FashionStore.API.DTOs.Payments
{
    public class XacNhanMomoResponseDto
    {
        public Guid DonHangId { get; set; }
        public string MaDonHang { get; set; } = string.Empty;
        public bool ThanhCong { get; set; }
        public string TrangThaiThanhToan { get; set; } = string.Empty;
        public string TrangThaiGiaoDich { get; set; } = string.Empty;
        public int ResultCode { get; set; }
        public string ThongBao { get; set; } = string.Empty;
        public string? MaGiaoDichMomo { get; set; }
        public decimal SoTien { get; set; }
    }
}
