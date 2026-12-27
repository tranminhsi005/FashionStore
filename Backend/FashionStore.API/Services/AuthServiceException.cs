namespace FashionStore.API.Services
{
    public class AuthServiceException : AppServiceException
    {
        public AuthServiceException(int statusCode, string message)
            : base(statusCode, message)
        {
        }
    }
}
