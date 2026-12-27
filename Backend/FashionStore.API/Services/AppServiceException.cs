namespace FashionStore.API.Services
{
    public abstract class AppServiceException : Exception
    {
        public int StatusCode { get; }

        protected AppServiceException(int statusCode, string message)
            : base(message)
        {
            StatusCode = statusCode;
        }
    }
}
