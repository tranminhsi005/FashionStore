namespace FashionStore.API.Services
{
    public class QuanTriDonHangServiceException : AppServiceException
    {
        public QuanTriDonHangServiceException(int statusCode, string message)
            : base(statusCode, message)
        {
        }
    }
}
