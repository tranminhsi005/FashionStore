namespace FashionStore.API.Configurations
{
    public class EmailOptions
    {
        public string Provider { get; set; } = "Brevo";

        public string Host { get; set; } = "smtp.gmail.com";

        public int Port { get; set; } = 587;

        public bool EnableSsl { get; set; } = true;

        public string Username { get; set; } = string.Empty;

        public string Password { get; set; } = string.Empty;

        public string FromEmail { get; set; } = string.Empty;

        public string FromName { get; set; } = "FashionStore";

        public string ApiKey { get; set; } = string.Empty;

        public string FrontendBaseUrl { get; set; } = "https://fashionstore-6aw.pages.dev";

        public int OtpExpireMinutes { get; set; } = 5;

        public int OtpResendCooldownSeconds { get; set; } = 60;
    }
}
