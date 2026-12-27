namespace FashionStore.API.Services
{
    public class HuyDonHangServiceException : AppServiceException
    {
        public HuyDonHangServiceException(int statusCode, string message)
            : base(statusCode, message)
        {
        }
    }
}
