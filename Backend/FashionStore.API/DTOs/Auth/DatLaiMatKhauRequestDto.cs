using System.ComponentModel.DataAnnotations;

namespace FashionStore.API.DTOs.Auth
{
    public class DatLaiMatKhauRequestDto
    {
        [Required(ErrorMessage = "Email không được để trống.")]
        [EmailAddress(ErrorMessage = "Email không hợp lệ.")]
        [StringLength(320)]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Mã OTP không được để trống.")]
        [RegularExpression(@"^\d{6}$", ErrorMessage = "Mã OTP phải gồm đúng 6 chữ số.")]
        public string MaOtp { get; set; } = string.Empty;

        [Required(ErrorMessage = "Mật khẩu mới không được để trống.")]
        [StringLength(128, MinimumLength = 8)]
        public string MatKhauMoi { get; set; } = string.Empty;
    }
}
