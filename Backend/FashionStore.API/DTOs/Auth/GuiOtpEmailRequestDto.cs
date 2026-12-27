using System.ComponentModel.DataAnnotations;

namespace FashionStore.API.DTOs.Auth
{
    public abstract class GuiOtpEmailRequestDto
    {
        [Required(ErrorMessage = "Email không được để trống.")]
        [EmailAddress(ErrorMessage = "Email không hợp lệ.")]
        [StringLength(320)]
        public string Email { get; set; } = string.Empty;
    }
}
