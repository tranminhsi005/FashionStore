
using System.ComponentModel.DataAnnotations;

namespace FashionStore.API.DTOs.Orders
{
    public class TaoDonHangRequestDto
    {
        [Required]
        public Guid DiaChiGiaoHangId { get; set; }

        [RegularExpression(
        "^(cod|chuyen_khoan)$",
        ErrorMessage = "Phương thức thanh toán không được hỗ trợ. Chỉ hỗ trợ COD hoặc chuyển khoản ngân hàng (VietQR)."
        )]
        public string PhuongThucThanhToan { get; set; } = "cod";

        [StringLength(1000)]
        public string? GhiChuKhachHang { get; set; }

        [Required]
        public Guid KhoaIdempotent { get; set; }

        public List<Guid>? GioHangChiTietIds { get; set; }
    }
}
