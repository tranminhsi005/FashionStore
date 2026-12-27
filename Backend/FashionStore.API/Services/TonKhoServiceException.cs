namespace FashionStore.API.Services
{
    public class TonKhoServiceException : AppServiceException
    {
        public TonKhoServiceException(string message, int statusCode = 400)
            : base(statusCode, message)
        {
        }
    }
}
