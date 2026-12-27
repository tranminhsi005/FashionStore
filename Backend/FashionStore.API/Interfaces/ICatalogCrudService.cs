namespace FashionStore.API.Interfaces
{
    public interface ICatalogCrudService<in TRequest, TResponse>
    {
        Task<List<TResponse>> LayDanhSachAsync(
            bool baoGomNgungHoatDong,
            CancellationToken cancellationToken);

        Task<TResponse> TaoAsync(
            TRequest dto,
            CancellationToken cancellationToken);

        Task<TResponse?> CapNhatAsync(
            Guid id,
            TRequest dto,
            CancellationToken cancellationToken);

        Task<bool> NgungHoatDongAsync(
            Guid id,
            CancellationToken cancellationToken);
    }
}
