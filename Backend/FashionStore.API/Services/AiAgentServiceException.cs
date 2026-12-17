namespace FashionStore.API.Services
{
    public class AiAgentServiceException : Exception
    {
        public int StatusCode { get; }

        public AiAgentServiceException(int statusCode, string message)
            : base(message)
        {
            StatusCode = statusCode;
        }
    }
}
