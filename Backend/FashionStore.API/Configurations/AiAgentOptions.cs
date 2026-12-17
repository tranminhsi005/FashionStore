namespace FashionStore.API.Configurations
{
    public class AiAgentOptions
    {
        public string ApiKey { get; set; } = string.Empty;

        public string Model { get; set; } = "gemini-3.5-flash-preview";

        public string BaseUrl { get; set; } = "https://generativelanguage.googleapis.com/v1beta";

        public int CacheMinutes { get; set; } = 5;

        public int MaxToolRounds { get; set; } = 5;

        public int MaxHistoryMessages { get; set; } = 12;

        public int MaxMessageLength { get; set; } = 1200;

        public int TimeoutSeconds { get; set; } = 30;

        public int RateLimitPerMinute { get; set; } = 25;
    }
}
