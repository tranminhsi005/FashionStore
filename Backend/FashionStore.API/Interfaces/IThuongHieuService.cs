using FashionStore.API.DTOs.Catalog;

namespace FashionStore.API.Interfaces
{
    public interface IThuongHieuService : ICatalogCrudService<ThuongHieuRequestDto, ThuongHieuResponseDto>
    {
        Task<ThuongHieuResponseDto?> LayTheoSlugAsync(
            string slug,
            CancellationToken cancellationToken);
    }
}
