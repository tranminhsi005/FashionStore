using System.ComponentModel.DataAnnotations;

namespace FashionStore.API.DTOs.Products
{
    public class TaoSanPhamRequestDto : CapNhatSanPhamRequestDto
    {
        [Required(ErrorMessage = "Sản phẩm cần có ít nhất một biến thể.")]
        [MinLength(1, ErrorMessage = "Sản phẩm cần có ít nhất một biến thể.")]
        public List<TaoBienTheSanPhamRequestDto> BienThes { get; set; } = new();
    }
}
