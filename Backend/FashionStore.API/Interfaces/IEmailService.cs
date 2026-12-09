using FashionStore.API.DTOs.Email;

namespace FashionStore.API.Interfaces
{
    public interface IEmailService
    {
        Task GuiEmailOtpDangKyAsync(
            string emailNhan,
            string maOtp,
            int soPhutHetHan,
            CancellationToken cancellationToken);

        Task GuiEmailOtpQuenMatKhauAsync(
            string emailNhan,
            string? hoTen,
            string maOtp,
            int soPhutHetHan,
            CancellationToken cancellationToken);

        Task GuiEmailDonHangMoiAsync(
            ThongBaoEmailDonHangDto thongTin,
            CancellationToken cancellationToken);

        Task GuiEmailCapNhatDonHangAsync(
            ThongBaoEmailCapNhatDonHangDto thongTin,
            CancellationToken cancellationToken);
    }
}
