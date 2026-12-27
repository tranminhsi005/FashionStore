namespace FashionStore.API.DTOs.Auth
{
    public class NguoiDungResponseDto : DangKyResponseDto
    {
        public List<string> VaiTros { get; set; } = new();
    }
}
