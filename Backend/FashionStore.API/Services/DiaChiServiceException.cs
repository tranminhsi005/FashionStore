namespace FashionStore.API.Services
{
    public class DiaChiServiceException : AppServiceException
    {
        public DiaChiServiceException(string message, int statusCode = 400)
            : base(statusCode, message)
        {
        }
    }
}
