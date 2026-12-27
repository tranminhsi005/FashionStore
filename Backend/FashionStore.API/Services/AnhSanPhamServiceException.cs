namespace FashionStore.API.Services
{
    public class AnhSanPhamServiceException : AppServiceException
    {
        public AnhSanPhamServiceException(string message, int statusCode = 400)
            : base(statusCode, message)
        {
        }
    }
}
