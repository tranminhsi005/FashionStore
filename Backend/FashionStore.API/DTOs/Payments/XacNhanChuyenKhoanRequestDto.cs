using System.ComponentModel.DataAnnotations;

namespace FashionStore.API.DTOs.Payments
{
    public class XacNhanChuyenKhoanRequestDto
    {
        public bool DaNhanDuTien { get; set; }

        [StringLength(120)]
        public string? MaGiaoDichNganHang { get; set; }

        [StringLength(1000)]
        public string? GhiChu { get; set; }
    }
}
