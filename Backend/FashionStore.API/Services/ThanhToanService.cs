using FashionStore.API.Data;
using FashionStore.API.DTOs.Payments;
using FashionStore.API.Helpers;
using FashionStore.API.Interfaces;
using FashionStore.API.Models.Entities;
using Microsoft.EntityFrameworkCore;

namespace FashionStore.API.Services
{
    public class ThanhToanService : IThanhToanService
    {
        private readonly AppDbContext _context;
        private readonly IEmailService? _emailService;
        private readonly ILogger<ThanhToanService>? _logger;

        public ThanhToanService(
            AppDbContext context,
            IEmailService? emailService = null,
            ILogger<ThanhToanService>? logger = null)
        {
            _context = context;
            _emailService = emailService;
            _logger = logger;
        }

        // =====================================================
        // 1. ADMIN XAC NHAN DA GIAO VA THU TIEN COD
        // =====================================================

        public async Task<XacNhanDaGiaoCODResponseDto> XacNhanDaGiaoCODAsync(
            Guid adminId,
            Guid donHangId,
            XacNhanDaGiaoCODRequestDto request,
            CancellationToken cancellationToken)
        {
            KiemTraRequest(adminId, donHangId, request);

            var ketQuaTx = await DbLockHelper.ThucThiTrongTransactionAsync(
                _context,
                async () =>
                {
                    var donHang = await DbLockHelper.KhoaDonHangAsync(
                        _context,
                        donHangId,
                        () => new ThanhToanServiceException(404, "Không tìm thấy đơn hàng."),
                        cancellationToken);

                    if (donHang.PhuongThucThanhToan != "cod")
                    {
                        throw new ThanhToanServiceException(
                            409,
                            "Chức năng này chỉ áp dụng cho đơn hàng thanh toán tiền mặt khi nhận hàng (COD).");
                    }

                    var thanhToan = await _context.ThanhToans
                        .Where(x => x.DonHangId == donHangId)
                        .OrderByDescending(x => x.NgayTao)
                        .FirstOrDefaultAsync(cancellationToken)
                        ?? throw new ThanhToanServiceException(409, "Không tìm thấy bản ghi thanh toán của đơn hàng.");

                    if (thanhToan.PhuongThuc != "cod")
                    {
                        throw new ThanhToanServiceException(
                            409,
                            "Phương thức của bản ghi thanh toán không khớp với đơn hàng.");
                    }

                    var vanChuyen = await _context.VanChuyens
                        .FirstOrDefaultAsync(x => x.DonHangId == donHangId, cancellationToken)
                        ?? throw new ThanhToanServiceException(409, "Không tìm thấy thông tin vận chuyển của đơn hàng.");

                    bool daHoanTat =
                        donHang.TrangThai == "da_giao" &&
                        donHang.TrangThaiThanhToan == "da_thanh_toan" &&
                        thanhToan.TrangThai == "thanh_cong" &&
                        vanChuyen.TrangThai == "da_giao";

                    if (daHoanTat)
                    {
                        return (
                            DonHang: donHang,
                            ThanhToan: thanhToan,
                            VanChuyen: vanChuyen,
                            DaXacNhanTruocDo: true,
                            ThoiDiem: donHang.NgayCapNhat);
                    }

                    if (donHang.TrangThai != "dang_giao")
                    {
                        throw new ThanhToanServiceException(
                            409,
                            "Chỉ được xác nhận đã giao khi đơn hàng đang ở trạng thái đang giao.");
                    }

                    if (vanChuyen.TrangThai != "dang_giao")
                    {
                        throw new ThanhToanServiceException(
                            409,
                            "Vận chuyển phải ở trạng thái đang giao trước khi xác nhận hoàn tất.");
                    }

                    if (donHang.TrangThaiThanhToan != "cho_thanh_toan" ||
                        thanhToan.TrangThai != "cho_thanh_toan")
                    {
                        throw new ThanhToanServiceException(
                            409,
                            "Trạng thái thanh toán hiện tại không hợp lệ để xác nhận COD.");
                    }

                    DateTimeOffset hienTai = DateTimeOffset.UtcNow;

                    thanhToan.TrangThai = "thanh_cong";
                    thanhToan.ThoiDiemThanhToan = hienTai;
                    thanhToan.NgayCapNhat = hienTai;

                    string trangThaiDonHangCu = donHang.TrangThai;
                    donHang.TrangThaiThanhToan = "da_thanh_toan";
                    donHang.TrangThai = "da_giao";
                    donHang.NgayCapNhat = hienTai;

                    vanChuyen.TrangThai = "da_giao";
                    vanChuyen.ThoiDiemGiaoHang = hienTai;
                    vanChuyen.NgayCapNhat = hienTai;
                    vanChuyen.GhiChu = string.IsNullOrWhiteSpace(request.GhiChu)
                        ? "Đã giao hàng và thu đủ tiền mặt từ khách hàng."
                        : request.GhiChu.Trim();

                    _context.LichSuTrangThaiDonHangs.Add(new LichSuTrangThaiDonHang
                    {
                        Id = Guid.NewGuid(),
                        DonHangId = donHangId,
                        TrangThaiCu = trangThaiDonHangCu,
                        TrangThaiMoi = "da_giao",
                        NguoiThucHienId = adminId,
                        GhiChu = string.IsNullOrWhiteSpace(request.GhiChu)
                            ? "Admin xác nhận đã giao hàng và thu đủ tiền mặt."
                            : request.GhiChu.Trim(),
                        NgayTao = hienTai
                    });

                    await _context.SaveChangesAsync(cancellationToken);

                    return (
                        DonHang: donHang,
                        ThanhToan: thanhToan,
                        VanChuyen: vanChuyen,
                        DaXacNhanTruocDo: false,
                        ThoiDiem: hienTai);
                },
                cancellationToken);

            // Gui email sau khi commit thanh cong.
            if (!ketQuaTx.DaXacNhanTruocDo)
            {
                await OrderHelper.GuiEmailCapNhatTuDonHangAsync(
                    _context,
                    _emailService,
                    _logger,
                    ketQuaTx.DonHang,
                    "giao_thanh_cong_cod",
                    ketQuaTx.VanChuyen.TrangThai,
                    ketQuaTx.VanChuyen.DonViVanChuyen,
                    ketQuaTx.VanChuyen.MaVanDon,
                    maGiaoDichNganHang: null,
                    request.GhiChu,
                    ketQuaTx.ThoiDiem);
            }

            return TaoResponse(
                ketQuaTx.DonHang,
                ketQuaTx.ThanhToan,
                ketQuaTx.VanChuyen,
                ketQuaTx.DaXacNhanTruocDo);
        }

        // =====================================================
        // 2. ADMIN XAC NHAN DA NHAN TIEN CHUYEN KHOAN VIETQR
        // =====================================================

        public async Task<XacNhanChuyenKhoanResponseDto> XacNhanChuyenKhoanAsync(
            Guid adminId,
            Guid donHangId,
            XacNhanChuyenKhoanRequestDto request,
            CancellationToken cancellationToken)
        {
            KiemTraThongTinCoBan(adminId, donHangId);

            if (request == null)
            {
                throw new ThanhToanServiceException(400, "Dữ liệu xác nhận chuyển khoản không hợp lệ.");
            }

            if (!request.DaNhanDuTien)
            {
                throw new ThanhToanServiceException(
                    400,
                    "Vui lòng xác nhận đã nhận đủ tiền chuyển khoản từ khách hàng.");
            }

            var ketQuaTx = await DbLockHelper.ThucThiTrongTransactionAsync(
                _context,
                async () =>
                {
                    var donHang = await DbLockHelper.KhoaDonHangAsync(
                        _context,
                        donHangId,
                        () => new ThanhToanServiceException(404, "Không tìm thấy đơn hàng."),
                        cancellationToken);

                    if (donHang.PhuongThucThanhToan != "chuyen_khoan")
                    {
                        throw new ThanhToanServiceException(
                            409,
                            "Đơn hàng này không sử dụng phương thức chuyển khoản ngân hàng.");
                    }

                    if (donHang.TrangThai == "da_huy")
                    {
                        throw new ThanhToanServiceException(
                            409,
                            "Không thể xác nhận thanh toán cho đơn hàng đã hủy.");
                    }

                    var thanhToan = await _context.ThanhToans
                        .Where(x => x.DonHangId == donHangId)
                        .OrderByDescending(x => x.NgayTao)
                        .FirstOrDefaultAsync(cancellationToken);

                    if (donHang.TrangThaiThanhToan == "da_thanh_toan" ||
                        thanhToan?.TrangThai == "thanh_cong")
                    {
                        return (
                            DonHang: donHang,
                            ThanhToan: thanhToan,
                            DaXacNhanTruocDo: true,
                            ThoiDiem: donHang.NgayCapNhat);
                    }

                    DateTimeOffset hienTai = DateTimeOffset.UtcNow;
                    string? maGiaoDich = string.IsNullOrWhiteSpace(request.MaGiaoDichNganHang)
                        ? null
                        : request.MaGiaoDichNganHang.Trim();

                    if (thanhToan == null)
                    {
                        thanhToan = new ThanhToan
                        {
                            Id = Guid.NewGuid(),
                            DonHangId = donHang.Id,
                            CongThanhToan = "vietqr",
                            PhuongThuc = "chuyen_khoan",
                            SoTien = donHang.TongThanhToan,
                            TienTe = "VND",
                            TrangThai = "thanh_cong",
                            MaGiaoDichNhaCungCap = maGiaoDich,
                            ThoiDiemThanhToan = hienTai,
                            NgayTao = hienTai,
                            NgayCapNhat = hienTai
                        };
                        _context.ThanhToans.Add(thanhToan);
                    }
                    else
                    {
                        thanhToan.CongThanhToan = "vietqr";
                        thanhToan.PhuongThuc = "chuyen_khoan";
                        thanhToan.TrangThai = "thanh_cong";
                        thanhToan.MaGiaoDichNhaCungCap = maGiaoDich;
                        thanhToan.ThoiDiemThanhToan = hienTai;
                        thanhToan.NgayCapNhat = hienTai;
                    }

                    donHang.TrangThaiThanhToan = "da_thanh_toan";
                    donHang.NgayCapNhat = hienTai;

                    await _context.SaveChangesAsync(cancellationToken);

                    return (
                        DonHang: donHang,
                        ThanhToan: (ThanhToan?)thanhToan,
                        DaXacNhanTruocDo: false,
                        ThoiDiem: hienTai);
                },
                cancellationToken);

            // Gui email sau khi commit thanh cong.
            if (!ketQuaTx.DaXacNhanTruocDo)
            {
                var vanChuyenHienTai = await _context.VanChuyens
                    .AsNoTracking()
                    .FirstOrDefaultAsync(x => x.DonHangId == ketQuaTx.DonHang.Id, CancellationToken.None);

                await OrderHelper.GuiEmailCapNhatTuDonHangAsync(
                    _context,
                    _emailService,
                    _logger,
                    ketQuaTx.DonHang,
                    "xac_nhan_thanh_toan",
                    vanChuyenHienTai?.TrangThai,
                    vanChuyenHienTai?.DonViVanChuyen,
                    vanChuyenHienTai?.MaVanDon,
                    ketQuaTx.ThanhToan?.MaGiaoDichNhaCungCap,
                    request.GhiChu,
                    ketQuaTx.ThoiDiem);
            }

            return TaoResponseChuyenKhoan(
                ketQuaTx.DonHang,
                ketQuaTx.ThanhToan,
                ketQuaTx.DaXacNhanTruocDo);
        }

        // =====================================================
        // PRIVATE HELPERS
        // =====================================================

        private static void KiemTraThongTinCoBan(Guid adminId, Guid donHangId)
        {
            if (adminId == Guid.Empty)
            {
                throw new ThanhToanServiceException(401, "Không xác định được tài khoản quản trị.");
            }

            if (donHangId == Guid.Empty)
            {
                throw new ThanhToanServiceException(400, "ID đơn hàng không hợp lệ.");
            }
        }

        private static void KiemTraRequest(
            Guid adminId,
            Guid donHangId,
            XacNhanDaGiaoCODRequestDto request)
        {
            KiemTraThongTinCoBan(adminId, donHangId);

            if (request == null)
            {
                throw new ThanhToanServiceException(400, "Dữ liệu xác nhận thanh toán không hợp lệ.");
            }

            if (!request.DaThuDuTien)
            {
                throw new ThanhToanServiceException(
                    400,
                    "Vui lòng xác nhận đã thu đủ tiền mặt từ khách hàng.");
            }
        }

        private static XacNhanDaGiaoCODResponseDto TaoResponse(
            DonHang donHang,
            ThanhToan thanhToan,
            VanChuyen vanChuyen,
            bool daXacNhanTruocDo)
        {
            return new XacNhanDaGiaoCODResponseDto
            {
                DonHangId = donHang.Id,
                MaDonHang = donHang.MaDonHang,
                TrangThaiDonHang = donHang.TrangThai,
                TrangThaiThanhToan = donHang.TrangThaiThanhToan,
                TrangThaiGiaoDich = thanhToan.TrangThai,
                TrangThaiVanChuyen = vanChuyen.TrangThai,
                PhuongThucThanhToan = donHang.PhuongThucThanhToan,
                SoTienDaThu = thanhToan.SoTien,
                ThoiDiemThanhToan = thanhToan.ThoiDiemThanhToan,
                DaXacNhanTruocDo = daXacNhanTruocDo
            };
        }

        private static XacNhanChuyenKhoanResponseDto TaoResponseChuyenKhoan(
            DonHang donHang,
            ThanhToan? thanhToan,
            bool daXacNhanTruocDo)
        {
            return new XacNhanChuyenKhoanResponseDto
            {
                DonHangId = donHang.Id,
                MaDonHang = donHang.MaDonHang,
                TrangThaiDonHang = donHang.TrangThai,
                TrangThaiThanhToan = donHang.TrangThaiThanhToan,
                TrangThaiGiaoDich = thanhToan?.TrangThai ?? "thanh_cong",
                PhuongThucThanhToan = donHang.PhuongThucThanhToan,
                SoTienDaNhan = thanhToan?.SoTien ?? donHang.TongThanhToan,
                MaGiaoDichNganHang = thanhToan?.MaGiaoDichNhaCungCap,
                ThoiDiemThanhToan = thanhToan?.ThoiDiemThanhToan,
                DaXacNhanTruocDo = daXacNhanTruocDo
            };
        }
    }
}
