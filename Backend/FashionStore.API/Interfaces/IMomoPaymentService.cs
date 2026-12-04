using FashionStore.API.DTOs.Payments;

namespace FashionStore.API.Interfaces
{
    public interface IMomoPaymentService
    {
        Task<TaoLienKetMomoResponseDto> TaoLienKetThanhToanAsync(
            Guid nguoiDungId,
            Guid donHangId,
            CancellationToken cancellationToken);

        Task<XacNhanMomoResponseDto> XacNhanReturnAsync(
            Guid nguoiDungId,
            MomoReturnRequestDto request,
            CancellationToken cancellationToken);

        Task XuLyIpnAsync(
            MomoIpnRequestDto request,
            CancellationToken cancellationToken);
    }
}
