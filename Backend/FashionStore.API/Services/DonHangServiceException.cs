namespace FashionStore.API.Services
{
    public class DonHangServiceException : AppServiceException
    {
        public DonHangServiceException(int statusCode, string message)
            : base(statusCode, message)
        {
        }
    }
}
