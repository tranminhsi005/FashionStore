
using FashionStore.API.DTOs.Payments;

namespace FashionStore.API.Interfaces
{
    public interface IThanhToanService
    {
        Task<XacNhanDaGiaoCODResponseDto> XacNhanDaGiaoCODAsync(
            Guid adminId,
            Guid donHangId,
            XacNhanDaGiaoCODRequestDto request,
            CancellationToken cancellationToken
        );

        Task<XacNhanChuyenKhoanResponseDto> XacNhanChuyenKhoanAsync(
            Guid adminId,
            Guid donHangId,
            XacNhanChuyenKhoanRequestDto request,
            CancellationToken cancellationToken
        );
    }
}
