namespace FashionStore.API.DTOs.Payments
{
    public class VietQrInfoDto
    {
        public string MaNganHang { get; set; } = string.Empty;
        public string TenNganHang { get; set; } = string.Empty;
        public string SoTaiKhoan { get; set; } = string.Empty;
        public string ChuTaiKhoan { get; set; } = string.Empty;
        public long SoTien { get; set; }
        public string NoiDungChuyenKhoan { get; set; } = string.Empty;
        public string QrUrl { get; set; } = string.Empty;
    }
}
