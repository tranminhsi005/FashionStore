using FashionStore.API.Data;
using FashionStore.API.DTOs.Common;
using FashionStore.API.DTOs.Email;
using FashionStore.API.DTOs.Orders;
using FashionStore.API.Helpers;
using FashionStore.API.Interfaces;
using FashionStore.API.Models.Entities;
using Microsoft.EntityFrameworkCore;

namespace FashionStore.API.Services
{
    public class QuanTriDonHangService : IQuanTriDonHangService
    {
        private readonly AppDbContext _context;
        private readonly IEmailService? _emailService;
        private readonly ILogger<QuanTriDonHangService>? _logger;

        public QuanTriDonHangService(
            AppDbContext context,
            IEmailService? emailService = null,
            ILogger<QuanTriDonHangService>? logger = null)
        {
            _context = context;
            _emailService = emailService;
            _logger = logger;
        }

        // =====================================================
        // 1. LAY DANH SACH DON HANG ADMIN
        // =====================================================

        public async Task<PhanTrangResponseDto<DonHangAdminDanhSachResponseDto>> LayDanhSachAsync(
            int trang,
            int kichThuocTrang,
            string? trangThai,
            string? tuKhoa,
            CancellationToken cancellationToken)
        {
            Func<string, Exception> taoLoi = msg => new QuanTriDonHangServiceException(400, msg);
            PaginationHelper.KiemTraThamSo(trang, kichThuocTrang, 50, taoLoi);
            int soLuongBoQua = PaginationHelper.TinhViTriBoQua(
                trang,
                kichThuocTrang,
                taoLoi,
                "Số trang yêu cầu quá lớn.");

            var query = _context.DonHangs.AsNoTracking().AsQueryable();

            string? trangThaiLoc = OrderHelper.ChuanHoaVaKiemTraTrangThaiLoc(trangThai, taoLoi);
            if (trangThaiLoc != null)
            {
                query = query.Where(x => x.TrangThai == trangThaiLoc);
            }

            if (!string.IsNullOrWhiteSpace(tuKhoa))
            {
                string tuKhoaTimKiem = tuKhoa.Trim().ToLowerInvariant();
                query = query.Where(x =>
                    x.MaDonHang.ToLower().Contains(tuKhoaTimKiem) ||
                    x.TenNguoiNhan.ToLower().Contains(tuKhoaTimKiem) ||
                    x.SoDienThoaiNhan.Contains(tuKhoaTimKiem) ||
                    x.NguoiDung.HoTen.ToLower().Contains(tuKhoaTimKiem) ||
                    x.NguoiDung.Email.ToLower().Contains(tuKhoaTimKiem));
            }

            int tongSoBanGhi = await query.CountAsync(cancellationToken);

            var danhSach = await query
                .OrderByDescending(x => x.NgayTao)
                .ThenByDescending(x => x.Id)
                .Skip(soLuongBoQua)
                .Take(kichThuocTrang)
                .Select(x => new DonHangAdminDanhSachResponseDto
                {
                    Id = x.Id,
                    MaDonHang = x.MaDonHang,
                    NguoiDungId = x.NguoiDungId,
                    TenKhachHang = x.NguoiDung.HoTen,
                    EmailKhachHang = x.NguoiDung.Email,
                    TrangThai = x.TrangThai,
                    TrangThaiThanhToan = x.TrangThaiThanhToan,
                    PhuongThucThanhToan = x.PhuongThucThanhToan,
                    CongThanhToan = x.ThanhToans
                        .OrderByDescending(t => t.NgayTao)
                        .Select(t => t.CongThanhToan)
                        .FirstOrDefault(),
                    TongThanhToan = x.TongThanhToan,
                    TenNguoiNhan = x.TenNguoiNhan,
                    SoDienThoaiNhan = x.SoDienThoaiNhan,
                    NgayTao = x.NgayTao
                })
                .ToListAsync(cancellationToken);

            return PaginationHelper.TaoKetQua(danhSach, trang, kichThuocTrang, tongSoBanGhi);
        }

        // =====================================================
        // 2. LAY CHI TIET DON HANG ADMIN
        // =====================================================

        public async Task<DonHangAdminChiTietResponseDto?> LayChiTietAsync(
            Guid donHangId,
            CancellationToken cancellationToken)
        {
            var donHang = await _context.DonHangs
                .AsNoTracking()
                .Include(x => x.NguoiDung)
                .Include(x => x.ChiTietDonHangs)
                .Include(x => x.ThanhToans)
                .Include(x => x.VanChuyen)
                .Include(x => x.LichSuTrangThaiDonHangs)
                .AsSplitQuery()
                .FirstOrDefaultAsync(x => x.Id == donHangId, cancellationToken);

            return donHang == null ? null : TaoResponseChiTiet(donHang);
        }

        // =====================================================
        // 3. CAP NHAT TRANG THAI DON HANG
        // =====================================================

        public async Task<DonHangAdminChiTietResponseDto> CapNhatTrangThaiAsync(
            Guid adminId,
            Guid donHangId,
            CapNhatTrangThaiDonHangAdminRequestDto request,
            CancellationToken cancellationToken)
        {
            string trangThaiMoi = KiemTraYeuCauCapNhat(
                adminId,
                request?.TrangThaiMoi,
                "Trạng thái đơn hàng không hợp lệ.");

            DateTimeOffset hienTai = await DbLockHelper.ThucThiTrongTransactionAsync(
                _context,
                async () =>
                {
                    var donHang = await DbLockHelper.KhoaDonHangAsync(
                        _context,
                        donHangId,
                        () => new QuanTriDonHangServiceException(404, "Không tìm thấy đơn hàng."),
                        cancellationToken);

                    KiemTraDieuKienXacNhanDaGiao(donHang, trangThaiMoi);

                    string trangThaiCu = donHang.TrangThai;
                    bool chuyenTrangThaiHopLe = (trangThaiCu, trangThaiMoi) is
                        ("cho_xac_nhan", "da_xac_nhan") or
                        ("da_xac_nhan", "dang_chuan_bi");

                    if (!chuyenTrangThaiHopLe)
                    {
                        throw new QuanTriDonHangServiceException(
                            409,
                            $"Không thể chuyển đơn hàng từ trạng thái '{trangThaiCu}' sang '{trangThaiMoi}'.");
                    }

                    DateTimeOffset thoiDiem = DateTimeOffset.UtcNow;
                    donHang.TrangThai = trangThaiMoi;
                    donHang.NgayCapNhat = thoiDiem;

                    _context.LichSuTrangThaiDonHangs.Add(new LichSuTrangThaiDonHang
                    {
                        Id = Guid.NewGuid(),
                        DonHangId = donHang.Id,
                        TrangThaiCu = trangThaiCu,
                        TrangThaiMoi = trangThaiMoi,
                        NguoiThucHienId = adminId,
                        GhiChu = string.IsNullOrWhiteSpace(request!.GhiChu)
                            ? "Quản trị viên cập nhật trạng thái đơn hàng."
                            : request.GhiChu.Trim(),
                        NgayTao = thoiDiem
                    });

                    await _context.SaveChangesAsync(cancellationToken);
                    return thoiDiem;
                },
                cancellationToken);

            var ketQua = await LayChiTietAsync(donHangId, cancellationToken)
                ?? throw new QuanTriDonHangServiceException(500, "Không thể đọc lại đơn hàng sau khi cập nhật.");

            await GuiEmailCapNhatTuKetQuaAsync(ketQua, "trang_thai", request!.GhiChu, hienTai);
            return ketQua;
        }

        // =====================================================
        // 4. CAP NHAT TRANG THAI VAN CHUYEN
        // =====================================================

        public async Task<DonHangAdminChiTietResponseDto> CapNhatVanChuyenAsync(
            Guid adminId,
            Guid donHangId,
            CapNhatVanChuyenAdminRequestDto request,
            CancellationToken cancellationToken)
        {
            string trangThaiMoi = KiemTraYeuCauCapNhat(
                adminId,
                request?.TrangThaiMoi,
                "Trạng thái vận chuyển không hợp lệ.");

            DateTimeOffset hienTai = await DbLockHelper.ThucThiTrongTransactionAsync(
                _context,
                async () =>
                {
                    var donHang = await DbLockHelper.KhoaDonHangAsync(
                        _context,
                        donHangId,
                        () => new QuanTriDonHangServiceException(404, "Không tìm thấy đơn hàng."),
                        cancellationToken);

                    KiemTraDieuKienXacNhanDaGiao(donHang, trangThaiMoi);

                    if (donHang.TrangThai is not ("dang_chuan_bi" or "dang_giao"))
                    {
                        throw new QuanTriDonHangServiceException(
                            409,
                            "Đơn hàng chưa ở giai đoạn có thể cập nhật vận chuyển.");
                    }

                    var vanChuyen = await _context.VanChuyens
                        .FirstOrDefaultAsync(x => x.DonHangId == donHangId, cancellationToken)
                        ?? throw new QuanTriDonHangServiceException(
                            409,
                            "Không tìm thấy thông tin vận chuyển của đơn hàng.");

                    string trangThaiVanChuyenCu = vanChuyen.TrangThai;
                    bool chuyenTrangThaiHopLe = (trangThaiVanChuyenCu, trangThaiMoi, donHang.TrangThai) is
                        ("cho_xu_ly", "da_lay_hang", "dang_chuan_bi") or
                        ("da_lay_hang", "dang_giao", "dang_chuan_bi") or
                        ("da_lay_hang", "dang_giao", "dang_giao") or
                        ("dang_giao", "giao_that_bai", "dang_giao") or
                        ("dang_giao", "da_giao", "dang_giao") or
                        ("giao_that_bai", "da_lay_hang", "dang_giao");

                    if (!chuyenTrangThaiHopLe)
                    {
                        throw new QuanTriDonHangServiceException(
                            409,
                            $"Không thể chuyển trạng thái vận chuyển từ '{trangThaiVanChuyenCu}' sang '{trangThaiMoi}'.");
                    }

                    if (!string.IsNullOrWhiteSpace(request!.DonViVanChuyen))
                    {
                        vanChuyen.DonViVanChuyen = request.DonViVanChuyen.Trim();
                    }

                    if (!string.IsNullOrWhiteSpace(request.MaVanDon))
                    {
                        vanChuyen.MaVanDon = request.MaVanDon.Trim();
                    }

                    if (trangThaiMoi == "da_lay_hang" &&
                        (string.IsNullOrWhiteSpace(vanChuyen.DonViVanChuyen) ||
                         string.IsNullOrWhiteSpace(vanChuyen.MaVanDon)))
                    {
                        throw new QuanTriDonHangServiceException(
                            400,
                            "Vui lòng nhập đơn vị vận chuyển và mã vận đơn trước khi bàn giao hàng.");
                    }

                    DateTimeOffset thoiDiem = DateTimeOffset.UtcNow;
                    vanChuyen.TrangThai = trangThaiMoi;
                    vanChuyen.NgayCapNhat = thoiDiem;

                    if (trangThaiMoi == "da_lay_hang")
                    {
                        // Cap nhat lai thoi diem ban giao ca khi giao lai.
                        vanChuyen.ThoiDiemGuiHang = thoiDiem;
                    }
                    else if (trangThaiMoi == "da_giao")
                    {
                        vanChuyen.ThoiDiemGiaoHang = thoiDiem;
                    }

                    if (!string.IsNullOrWhiteSpace(request.GhiChu))
                    {
                        vanChuyen.GhiChu = request.GhiChu.Trim();
                    }

                    // Dong bo trang thai don hang theo buoc van chuyen
                    string? trangThaiDonHangCu = null;
                    string? trangThaiDonHangMoi = null;

                    if (trangThaiMoi == "dang_giao" && donHang.TrangThai == "dang_chuan_bi")
                    {
                        trangThaiDonHangCu = donHang.TrangThai;
                        trangThaiDonHangMoi = "dang_giao";
                    }
                    else if (trangThaiMoi == "da_giao" && donHang.TrangThai == "dang_giao")
                    {
                        trangThaiDonHangCu = donHang.TrangThai;
                        trangThaiDonHangMoi = "da_giao";
                    }

                    if (trangThaiDonHangMoi != null)
                    {
                        donHang.TrangThai = trangThaiDonHangMoi;
                        donHang.NgayCapNhat = thoiDiem;

                        _context.LichSuTrangThaiDonHangs.Add(new LichSuTrangThaiDonHang
                        {
                            Id = Guid.NewGuid(),
                            DonHangId = donHang.Id,
                            TrangThaiCu = trangThaiDonHangCu,
                            TrangThaiMoi = trangThaiDonHangMoi,
                            NguoiThucHienId = adminId,
                            GhiChu = string.IsNullOrWhiteSpace(request.GhiChu)
                                ? "Quản trị viên cập nhật trạng thái vận chuyển."
                                : request.GhiChu.Trim(),
                            NgayTao = thoiDiem
                        });
                    }

                    await _context.SaveChangesAsync(cancellationToken);
                    return thoiDiem;
                },
                cancellationToken);

            var ketQua = await LayChiTietAsync(donHangId, cancellationToken)
                ?? throw new QuanTriDonHangServiceException(500, "Không thể đọc lại đơn hàng sau khi cập nhật vận chuyển.");

            await GuiEmailCapNhatTuKetQuaAsync(ketQua, "van_chuyen", request!.GhiChu, hienTai);
            return ketQua;
        }

        // =====================================================
        // PRIVATE HELPERS
        // =====================================================

        private static string KiemTraYeuCauCapNhat(
            Guid adminId,
            string? trangThaiMoi,
            string thongBaoTrangThaiKhongHopLe)
        {
            if (adminId == Guid.Empty)
            {
                throw new QuanTriDonHangServiceException(401, "Không xác định được tài khoản quản trị.");
            }

            if (string.IsNullOrWhiteSpace(trangThaiMoi))
            {
                throw new QuanTriDonHangServiceException(400, thongBaoTrangThaiKhongHopLe);
            }

            return trangThaiMoi.Trim().ToLowerInvariant();
        }

        private static void KiemTraDieuKienXacNhanDaGiao(DonHang donHang, string trangThaiMoi)
        {
            if (trangThaiMoi != "da_giao")
            {
                return;
            }

            // Don COD phai dung API xac nhan da giao COD de dong thoi thu tien mat.
            if (donHang.PhuongThucThanhToan == "cod")
            {
                throw new QuanTriDonHangServiceException(
                    409,
                    "Hãy sử dụng API xác nhận đã giao COD để đồng thời xác nhận đã thu tiền mặt.");
            }

            if (donHang.TrangThaiThanhToan != "da_thanh_toan")
            {
                throw new QuanTriDonHangServiceException(
                    409,
                    "Đơn hàng thanh toán trực tuyến chưa hoàn tất thanh toán, chưa thể xác nhận đã giao.");
            }
        }

        private Task GuiEmailCapNhatTuKetQuaAsync(
            DonHangAdminChiTietResponseDto ketQua,
            string suKien,
            string? ghiChu,
            DateTimeOffset thoiDiem)
        {
            return OrderHelper.GuiEmailCapNhatAnToanAsync(
                _emailService,
                _logger,
                new ThongBaoEmailCapNhatDonHangDto
                {
                    DonHangId = ketQua.Id,
                    EmailNhan = ketQua.EmailKhachHang,
                    TenKhachHang = ketQua.TenKhachHang,
                    MaDonHang = ketQua.MaDonHang,
                    SuKien = suKien,
                    TrangThaiDonHang = ketQua.TrangThai,
                    TrangThaiThanhToan = ketQua.TrangThaiThanhToan,
                    TrangThaiVanChuyen = ketQua.TrangThaiVanChuyen,
                    PhuongThucThanhToan = ketQua.PhuongThucThanhToan,
                    TongThanhToan = ketQua.TongThanhToan,
                    DonViVanChuyen = ketQua.DonViVanChuyen,
                    MaVanDon = ketQua.MaVanDon,
                    GhiChu = string.IsNullOrWhiteSpace(ghiChu) ? null : ghiChu.Trim(),
                    ThoiDiem = thoiDiem
                });
        }

        private static DonHangAdminChiTietResponseDto TaoResponseChiTiet(DonHang donHang)
        {
            var thanhToan = donHang.ThanhToans
                .OrderByDescending(x => x.NgayTao)
                .FirstOrDefault();
            var vanChuyen = donHang.VanChuyen;

            return new DonHangAdminChiTietResponseDto
            {
                NguoiDungId = donHang.NguoiDungId,
                TenKhachHang = donHang.NguoiDung.HoTen,
                EmailKhachHang = donHang.NguoiDung.Email,
                Id = donHang.Id,
                MaDonHang = donHang.MaDonHang,
                TrangThai = donHang.TrangThai,
                TrangThaiThanhToan = donHang.TrangThaiThanhToan,
                PhuongThucThanhToan = donHang.PhuongThucThanhToan,
                TongTienHang = donHang.TongTienHang,
                TienGiamGia = donHang.TienGiamGia,
                PhiVanChuyen = donHang.PhiVanChuyen,
                TongThanhToan = donHang.TongThanhToan,
                TienTe = donHang.TienTe,
                TenNguoiNhan = donHang.TenNguoiNhan,
                SoDienThoaiNhan = donHang.SoDienThoaiNhan,
                TinhThanhNhan = donHang.TinhThanhNhan,
                QuanHuyenNhan = donHang.QuanHuyenNhan,
                PhuongXaNhan = donHang.PhuongXaNhan,
                DiaChiChiTietNhan = donHang.DiaChiChiTietNhan,
                GhiChuKhachHang = donHang.GhiChuKhachHang,
                CongThanhToan = thanhToan?.CongThanhToan,
                TrangThaiGiaoDichThanhToan = thanhToan?.TrangThai,
                SoTienThanhToan = thanhToan?.SoTien,
                TrangThaiVanChuyen = vanChuyen?.TrangThai,
                DonViVanChuyen = vanChuyen?.DonViVanChuyen,
                MaVanDon = vanChuyen?.MaVanDon,
                NgayTao = donHang.NgayTao,
                ChiTietDonHangs = OrderHelper.MapChiTietDonHangs(donHang.ChiTietDonHangs),
                LichSuTrangThai = OrderHelper.MapLichSuTrangThai(donHang.LichSuTrangThaiDonHangs)
            };
        }
    }
}
