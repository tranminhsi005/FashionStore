namespace FashionStore.API.Helpers
{
    public static class MediaHelper
    {
        public const string LoaiHinhAnh = "hinh_anh";
        public const string LoaiMoHinh3D = "mo_hinh_3d";

        // Chi dung cho kiem tra tren RAM; trong IQueryable EF Core phai giu EndsWith(".glb") de dich SQL.
        public static bool LaMoHinh3D(string? duongDan)
        {
            return !string.IsNullOrWhiteSpace(duongDan) &&
                duongDan.EndsWith(".glb", StringComparison.OrdinalIgnoreCase);
        }

        public static string LayLoaiMedia(string? duongDan)
        {
            return LaMoHinh3D(duongDan) ? LoaiMoHinh3D : LoaiHinhAnh;
        }
    }
}
