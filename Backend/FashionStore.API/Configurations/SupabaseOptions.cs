namespace FashionStore.API.Configurations
{
    public class SupabaseOptions
    {
        public string Url { get; set; } = string.Empty;

        public string SecretKey { get; set; } = string.Empty;

        public string BucketName { get; set; } = string.Empty;

        public string Model3DBucketName { get; set; } = "mo-hinh-3d";
    }
}