namespace FashionStore.API.Configurations
{
    public class MomoOptions
    {
        public string PartnerCode { get; set; } = string.Empty;
        public string AccessKey { get; set; } = string.Empty;
        public string SecretKey { get; set; } = string.Empty;
        public string ApiEndpoint { get; set; } = "https://test-payment.momo.vn/v2/gateway/api/create";
        public string QueryEndpoint { get; set; } = "https://test-payment.momo.vn/v2/gateway/api/query";
        public string RedirectUrl { get; set; } = "http://localhost:5173/thanh-toan/momo-return";
        public string IpnUrl { get; set; } = "http://localhost:5150/api/v1/thanh-toan/momo/ipn";
        public string RequestType { get; set; } = "captureWallet";
    }
}
