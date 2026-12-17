using System.ComponentModel.DataAnnotations;

namespace FashionStore.API.DTOs.AiAgent
{
    public class AiChatRequestDto
    {
        [Required(ErrorMessage = "Vui lòng nhập nội dung tin nhắn.")]
        [StringLength(1200, ErrorMessage = "Tin nhắn không được vượt quá 1200 ký tự.")]
        public string Message { get; set; } = string.Empty;

        public List<AiChatHistoryItemDto>? History { get; set; }

        [StringLength(200)]
        public string? CurrentRoute { get; set; }
    }

    public class AiChatHistoryItemDto
    {
        public string Role { get; set; } = "user";

        [StringLength(4000)]
        public string Content { get; set; } = string.Empty;
    }

    public class AiChatResponseDto
    {
        public string Reply { get; set; } = string.Empty;

        public List<AiUiActionDto> Actions { get; set; } = new();

        public DateTimeOffset Timestamp { get; set; }

        public bool UsedCachedPopularData { get; set; }
    }

    public class AiUiActionDto
    {
        public string Type { get; set; } = "navigate";

        public string Route { get; set; } = "/";

        public string? TargetType { get; set; }

        public string Label { get; set; } = string.Empty;

        public string? Summary { get; set; }

        public Dictionary<string, object?>? Payload { get; set; }
    }

    public class AiPublicProductSummaryDto
    {
        public string Ten { get; set; } = string.Empty;

        public string Slug { get; set; } = string.Empty;

        public string DanhMuc { get; set; } = string.Empty;

        public string? ThuongHieu { get; set; }

        public decimal GiaThapNhat { get; set; }

        public decimal GiaCaoNhat { get; set; }

        public decimal? GiaNiemYetThapNhat { get; set; }

        public decimal PhanTramGiamToiDa { get; set; }

        public bool ConHang { get; set; }

        public bool CoMoHinh3D { get; set; }

        public List<string> MauSacs { get; set; } = new();

        public List<string> KichCos { get; set; } = new();

        public int? TongLuotMua { get; set; }
    }

    public class AiCatalogRefItemDto
    {
        public Guid Id { get; set; }

        public string Ten { get; set; } = string.Empty;

        public string? Slug { get; set; }

        public string? Ma { get; set; }

        public string? MaHex { get; set; }
    }

    public class AiStorefrontPopularSnapshotDto
    {
        public DateTimeOffset CapNhatLucVn { get; set; }

        public DateTimeOffset HetHanLucVn { get; set; }

        public List<AiPublicProductSummaryDto> BanChayNhat { get; set; } = new();

        public List<AiPublicProductSummaryDto> NoiBatHot { get; set; } = new();

        public List<AiPublicProductSummaryDto> MoiNhat { get; set; } = new();

        public List<AiPublicProductSummaryDto> DangGiamGia { get; set; } = new();

        public List<AiPublicProductSummaryDto> CoMoHinh3D { get; set; } = new();

        public List<AiCatalogRefItemDto> DanhMucs { get; set; } = new();

        public List<AiCatalogRefItemDto> ThuongHieus { get; set; } = new();

        public List<AiCatalogRefItemDto> MauSacs { get; set; } = new();

        public List<AiCatalogRefItemDto> KichCos { get; set; } = new();
    }
}
