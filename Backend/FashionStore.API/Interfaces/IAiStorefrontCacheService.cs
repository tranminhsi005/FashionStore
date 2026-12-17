using FashionStore.API.DTOs.AiAgent;

namespace FashionStore.API.Interfaces
{
    public interface IAiStorefrontCacheService
    {
        Task<AiStorefrontPopularSnapshotDto> LaySnapshotCongKhaiAsync(
            CancellationToken cancellationToken
        );
    }
}
