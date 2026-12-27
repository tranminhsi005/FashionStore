namespace FashionStore.API.Services
{
    public class ThanhToanServiceException : AppServiceException
    {
        public ThanhToanServiceException(int statusCode, string message)
            : base(statusCode, message)
        {
        }
    }
}
