namespace FashionStore.API.Interfaces
{
    public interface IOtpService
    {
        Task<(Guid OtpId, string MaOtp, int SoPhutHetHan)> TaoVaLuuOtpAsync(
            string email,
            string mucDich,
            CancellationToken cancellationToken);

        Task HuyOtpAsync(
            Guid otpId,
            CancellationToken cancellationToken);

        Task XacThucVaSuDungOtpAsync(
            string email,
            string mucDich,
            string maOtp,
            CancellationToken cancellationToken);
    }
}
