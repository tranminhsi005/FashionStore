namespace FashionStore.API.DTOs.Payments
{
    public class TaoLienKetMomoResponseDto
    {
        public Guid DonHangId { get; set; }
        public string MaDonHang { get; set; } = string.Empty;
        public string PayUrl { get; set; } = string.Empty;
        public string? QrCodeUrl { get; set; }
        public string? Deeplink { get; set; }
        public string OrderIdMomo { get; set; } = string.Empty;
        public string RequestIdMomo { get; set; } = string.Empty;
        public long SoTien { get; set; }
    }
}
