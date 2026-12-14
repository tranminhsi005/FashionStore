using FashionStore.API.DTOs.Reports;

namespace FashionStore.API.Interfaces
{
    public interface IBaoCaoAdminService
    {
        Task<BaoCaoTongQuanAdminResponseDto> LayBaoCaoTongQuanAsync(
            string? ky,
            int? nam,
            int? thang,
            string? ngay,
            CancellationToken cancellationToken
        );
    }
}
