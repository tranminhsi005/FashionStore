using FashionStore.API.DTOs.AiAgent;

namespace FashionStore.API.Interfaces
{
    public interface IAiAgentService
    {
        Task<AiChatResponseDto> ChatStorefrontAsync(
            AiChatRequestDto request,
            Guid? khachHangId,
            CancellationToken cancellationToken
        );

        Task<AiChatResponseDto> ChatAdminAsync(
            AiChatRequestDto request,
            Guid adminId,
            CancellationToken cancellationToken
        );
    }
}
