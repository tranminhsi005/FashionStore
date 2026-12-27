using FashionStore.API.Data;
using FashionStore.API.DTOs.Orders;
using FashionStore.API.Helpers;
using FashionStore.API.Interfaces;
using FashionStore.API.Models.Entities;
using Microsoft.EntityFrameworkCore;

namespace FashionStore.API.Services
{
    public class HuyDonHangService : IHuyDonHangService
    {
        private readonly AppDbContext _context;
        private readonly IEmailService? _emailService;
        private readonly ILogger<HuyDonHangService>? _logger;

        public HuyDonHangService(
            AppDbContext context,
            IEmailService? emailService = null,
            ILogger<HuyDonHangService>? logger = null)
        {
            _context = context;
            _emailService = emailService;
            _logger = logger;
        }

        // =====================================================
        // 1. KHACH HANG / ADMIN HUY DON
        // =====================================================

        public Task<HuyDonHangResponseDto> KhachHangHuyAsync(
            Guid nguoiDungId,
            Guid donHangId,
            HuyDonHangRequestDto request,
            CancellationToken cancellationToken) =>
            HuyDonHangNoiBoAsync(nguoiDungId, donHangId, request, false, cancellationToken);

        public Task<HuyDonHangResponseDto> AdminHuyAsync(
            Guid adminId,
            Guid donHangId,
            HuyDonHangRequestDto request,
            CancellationToken cancellationToken) =>
            HuyDonHangNoiBoAsync(adminId, donHangId, request, true, cancellationToken);

        // =====================================================
        // 2. XU LY HUY DON DUNG CHUNG
        // =====================================================

        private async Task<HuyDonHangResponseDto> HuyDonHangNoiBoAsync(
            Guid nguoiThucHienId,
            Guid donHangId,
            HuyDonHangRequestDto request,
            bool laAdmin,
            CancellationToken cancellationToken)
        {
            KiemTraRequest(nguoiThucHienId, donHangId, request);
            string lyDoHuy = request.LyDoHuy.Trim();

            var ketQuaTx = await DbLockHelper.ThucThiTrongTransactionAsync(
                _context,
                async () =>
                {
                    if (!laAdmin)
                    {
                        await DbLockHelper.KhoaNguoiDungHoatDongAsync(
                            _context,
                            nguoiThucHienId,
                            () => new HuyDonHangServiceException(403, "Tài khoản không tồn tại hoặc đã bị vô hiệu hóa."),
                            cancellationToken);
                    }

                    var donHang = await DbLockHelper.KhoaDonHangAsync(
                        _context,
                        donHangId,
                        () => new HuyDonHangServiceException(404, "Không tìm thấy đơn hàng."),
                        cancellationToken);

                    if (!laAdmin && donHang.NguoiDungId != nguoiThucHienId)
                    {
                        throw new HuyDonHangServiceException(404, "Không tìm thấy đơn hàng.");
                    }

                    // Neu da huy truoc do thi tra ket qua cu, khong hoan kho lan nua.
                    if (donHang.TrangThai == "da_huy")
                    {
                        int soLuongDaHoan = await _context.LichSuTonKhos
                            .Where(x => x.DonHangId == donHangId && x.LoaiGiaoDich == "huy_don")
                            .SumAsync(x => (int?)x.SoLuongThayDoi, cancellationToken) ?? 0;

                        var vanChuyenCu = await _context.VanChuyens
                            .AsNoTracking()
                            .FirstOrDefaultAsync(x => x.DonHangId == donHangId, cancellationToken);

                        return (
                            DonHang: donHang,
                            VanChuyen: vanChuyenCu,
                            TongSoLuongHoanKho: soLuongDaHoan,
                            DaHuyTruocDo: true,
                            ThoiDiem: donHang.NgayCapNhat);
                    }

                    KiemTraTrangThaiChoPhepHuy(donHang.TrangThai, laAdmin);

                    bool donHangDaThanhToan = donHang.TrangThaiThanhToan is
                        "da_thanh_toan" or "da_hoan_tien" or "hoan_tien_mot_phan";

                    bool giaoDichDangXuLyHoacThanhCong = await _context.ThanhToans.AnyAsync(
                        x => x.DonHangId == donHangId &&
                             (x.TrangThai == "dang_xu_ly" ||
                              x.TrangThai == "thanh_cong" ||
                              x.TrangThai == "da_hoan_tien"),
                        cancellationToken);

                    if (donHangDaThanhToan || giaoDichDangXuLyHoacThanhCong)
                    {
                        throw new HuyDonHangServiceException(
                            409,
                            "Đơn hàng đã thanh toán hoặc giao dịch đang được xử lý. Không thể tự động hủy vì hệ thống chưa có chức năng hoàn tiền.");
                    }

                    var vanChuyen = await _context.VanChuyens
                        .FirstOrDefaultAsync(x => x.DonHangId == donHangId, cancellationToken);

                    if (vanChuyen != null && vanChuyen.TrangThai != "cho_xu_ly")
                    {
                        throw new HuyDonHangServiceException(
                            409,
                            "Đơn hàng đã được bàn giao hoặc đã bắt đầu xử lý vận chuyển. Không thể tự động hủy.");
                    }

                    var danhSachChiTiet = await _context.ChiTietDonHangs
                        .Where(x => x.DonHangId == donHangId)
                        .ToListAsync(cancellationToken);

                    if (danhSachChiTiet.Count == 0)
                    {
                        throw new HuyDonHangServiceException(409, "Đơn hàng không có chi tiết sản phẩm để hoàn kho.");
                    }

                    if (danhSachChiTiet.Any(x => !x.BienTheSanPhamId.HasValue))
                    {
                        throw new HuyDonHangServiceException(
                            409,
                            "Một biến thể sản phẩm của đơn hàng không còn tồn tại. Không thể tự động hoàn kho.");
                    }

                    DateTimeOffset hienTai = DateTimeOffset.UtcNow;
                    int tongSoLuongHoanKho = await HoanTonKhoAsync(
                        donHang,
                        danhSachChiTiet,
                        nguoiThucHienId,
                        hienTai,
                        cancellationToken);

                    string trangThaiCu = donHang.TrangThai;
                    donHang.TrangThai = "da_huy";
                    donHang.LyDoHuy = lyDoHuy;
                    donHang.NgayCapNhat = hienTai;

                    if (vanChuyen != null)
                    {
                        vanChuyen.TrangThai = "da_huy";
                        vanChuyen.NgayCapNhat = hienTai;
                        vanChuyen.GhiChu = "Đơn hàng đã bị hủy. Lý do: " + lyDoHuy;
                    }

                    _context.LichSuTrangThaiDonHangs.Add(new LichSuTrangThaiDonHang
                    {
                        Id = Guid.NewGuid(),
                        DonHangId = donHangId,
                        TrangThaiCu = trangThaiCu,
                        TrangThaiMoi = "da_huy",
                        NguoiThucHienId = nguoiThucHienId,
                        GhiChu = (laAdmin ? "Quản trị viên hủy đơn. Lý do: " : "Khách hàng hủy đơn. Lý do: ") + lyDoHuy,
                        NgayTao = hienTai
                    });

                    await _context.SaveChangesAsync(cancellationToken);

                    return (
                        DonHang: donHang,
                        VanChuyen: vanChuyen,
                        TongSoLuongHoanKho: tongSoLuongHoanKho,
                        DaHuyTruocDo: false,
                        ThoiDiem: hienTai);
                },
                cancellationToken);

            // Gui email sau khi commit thanh cong de khong chan luong huy don.
            if (!ketQuaTx.DaHuyTruocDo)
            {
                await OrderHelper.GuiEmailCapNhatTuDonHangAsync(
                    _context,
                    _emailService,
                    _logger,
                    ketQuaTx.DonHang,
                    laAdmin ? "admin_huy_don" : "khach_huy_don",
                    ketQuaTx.VanChuyen?.TrangThai,
                    ketQuaTx.VanChuyen?.DonViVanChuyen,
                    ketQuaTx.VanChuyen?.MaVanDon,
                    maGiaoDichNganHang: null,
                    lyDoHuy,
                    ketQuaTx.ThoiDiem);
            }

            return TaoResponse(
                ketQuaTx.DonHang,
                ketQuaTx.VanChuyen,
                ketQuaTx.TongSoLuongHoanKho,
                ketQuaTx.DaHuyTruocDo);
        }

        // =====================================================
        // PRIVATE HELPERS
        // =====================================================

        private static void KiemTraTrangThaiChoPhepHuy(string trangThai, bool laAdmin)
        {
            if (laAdmin)
            {
                if (trangThai is not ("cho_xac_nhan" or "da_xac_nhan" or "dang_chuan_bi"))
                {
                    throw new HuyDonHangServiceException(
                        409,
                        "Admin chỉ được hủy đơn khi đơn đang chờ xác nhận, đã xác nhận hoặc đang chuẩn bị.");
                }
                return;
            }

            if (trangThai is not ("cho_xac_nhan" or "da_xac_nhan"))
            {
                throw new HuyDonHangServiceException(
                    409,
                    "Bạn chỉ có thể hủy đơn khi đơn đang chờ xác nhận hoặc đã xác nhận.");
            }
        }

        private async Task<int> HoanTonKhoAsync(
            DonHang donHang,
            List<ChiTietDonHang> danhSachChiTiet,
            Guid nguoiThucHienId,
            DateTimeOffset hienTai,
            CancellationToken cancellationToken)
        {
            // Khoa theo BienTheId tang dan de tranh deadlock voi TonKhoService va luong dat hang.
            var danhSachNhom = danhSachChiTiet
                .GroupBy(x => x.BienTheSanPhamId!.Value)
                .OrderBy(x => x.Key)
                .Select(x => new
                {
                    BienTheId = x.Key,
                    SoLuong = x.Sum(ct => ct.SoLuong),
                    Sku = x.First().Sku,
                    TenSanPham = x.First().TenSanPham
                })
                .ToList();

            int tongSoLuongHoanKho = 0;

            foreach (var nhom in danhSachNhom)
            {
                if (nhom.SoLuong <= 0)
                {
                    throw new HuyDonHangServiceException(409, "Số lượng sản phẩm trong đơn hàng không hợp lệ.");
                }

                var bienThe = await DbLockHelper.KhoaBienTheAsync(_context, nhom.BienTheId, cancellationToken)
                    ?? throw new HuyDonHangServiceException(
                        409,
                        $"Không tìm thấy biến thể {nhom.Sku} để hoàn lại tồn kho.");

                if (bienThe.SoLuongTon > int.MaxValue - nhom.SoLuong)
                {
                    throw new HuyDonHangServiceException(409, "Số lượng tồn kho vượt giới hạn cho phép.");
                }

                bienThe.SoLuongTon += nhom.SoLuong;
                bienThe.NgayCapNhat = hienTai;

                _context.LichSuTonKhos.Add(new LichSuTonKho
                {
                    Id = Guid.NewGuid(),
                    BienTheSanPhamId = bienThe.Id,
                    DonHangId = donHang.Id,
                    NguoiThucHienId = nguoiThucHienId,
                    SoLuongThayDoi = nhom.SoLuong,
                    LoaiGiaoDich = "huy_don",
                    GhiChu =
                        $"Hoàn tồn kho do hủy đơn {donHang.MaDonHang}. Sản phẩm: {nhom.TenSanPham}. SKU: {nhom.Sku}",
                    NgayTao = hienTai
                });

                tongSoLuongHoanKho += nhom.SoLuong;
            }

            return tongSoLuongHoanKho;
        }

        private static void KiemTraRequest(
            Guid nguoiThucHienId,
            Guid donHangId,
            HuyDonHangRequestDto request)
        {
            if (nguoiThucHienId == Guid.Empty)
            {
                throw new HuyDonHangServiceException(401, "Không xác định được tài khoản thực hiện.");
            }

            if (donHangId == Guid.Empty)
            {
                throw new HuyDonHangServiceException(400, "ID đơn hàng không hợp lệ.");
            }

            if (request == null || string.IsNullOrWhiteSpace(request.LyDoHuy))
            {
                throw new HuyDonHangServiceException(400, "Vui lòng nhập lý do hủy đơn hàng.");
            }

            string lyDo = request.LyDoHuy.Trim();
            if (lyDo.Length < 3 || lyDo.Length > 500)
            {
                throw new HuyDonHangServiceException(400, "Lý do hủy phải từ 3 đến 500 ký tự.");
            }
        }

        private static HuyDonHangResponseDto TaoResponse(
            DonHang donHang,
            VanChuyen? vanChuyen,
            int tongSoLuongHoanKho,
            bool daHuyTruocDo)
        {
            return new HuyDonHangResponseDto
            {
                DonHangId = donHang.Id,
                MaDonHang = donHang.MaDonHang,
                TrangThai = donHang.TrangThai,
                LyDoHuy = donHang.LyDoHuy ?? string.Empty,
                TrangThaiVanChuyen = vanChuyen?.TrangThai,
                TongSoLuongHoanKho = tongSoLuongHoanKho,
                NgayCapNhat = donHang.NgayCapNhat,
                DaHuyTruocDo = daHuyTruocDo
            };
        }
    }
}
