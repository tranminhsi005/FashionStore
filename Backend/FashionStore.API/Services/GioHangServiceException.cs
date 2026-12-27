namespace FashionStore.API.Services
{
    public class GioHangServiceException : AppServiceException
    {
        public GioHangServiceException(string message, int statusCode = 400)
            : base(statusCode, message)
        {
        }
    }
}
