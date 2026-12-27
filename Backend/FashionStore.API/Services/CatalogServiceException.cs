namespace FashionStore.API.Services
{
    public class CatalogServiceException : AppServiceException
    {
        public CatalogServiceException(int statusCode, string message)
            : base(statusCode, message)
        {
        }
    }
}
