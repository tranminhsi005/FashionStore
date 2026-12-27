namespace FashionStore.API.Services
{
    public class AiAgentServiceException : AppServiceException
    {
        public AiAgentServiceException(int statusCode, string message)
            : base(statusCode, message)
        {
        }
    }
}
