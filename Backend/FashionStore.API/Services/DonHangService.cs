using System.Globalization;
using FashionStore.API.Configurations;
using FashionStore.API.Data;
using FashionStore.API.DTOs.Common;
using FashionStore.API.DTOs.Email;
using FashionStore.API.DTOs.Orders;
using FashionStore.API.DTOs.Payments;
using FashionStore.API.Helpers;
using FashionStore.API.Interfaces;
using FashionStore.API.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace FashionStore.API.Services
{
    public class DonHangService : IDonHangService
    {
        private readonly AppDbContext _context;
        private readonly VietQrOptions _vietQrOptions;
        private readonly IEmailService? _emailService;
        private readonly ILogger<DonHangService>? _logger;

        public DonHangService(
            AppDbContext context,
            IOptions<VietQrOptions>? vietQrOptions = null,
            IEmailService? emailService = null,
            ILogger<DonHangService>? logger = null)
        {
            _context = context;
            _vietQrOptions = vietQrOptions?.Value ?? new VietQrOptions();
            _emailService = emailService;
            _logger = logger;
        }

        // =====================================================
        // 1. LAY CHI TIET DON HANG CUA TOI
        // =====================================================

        public async Task<DonHangResponseDto?> LayChiTietCuaToiAsync(
            Guid nguoiDungId,
            Guid donHangId,
            CancellationToken cancellationToken)
        {
            var donHang = await _context.DonHangs
                .AsNoTracking()
                .Include(x => x.ChiTietDonHangs)
                .Include(x => x.ThanhToans)
                .Include(x => x.VanChuyen)
                .Include(x => x.LichSuTrangThaiDonHangs)
                .AsSplitQuery()
                .FirstOrDefaultAsync(
                    x => x.Id == donHangId && x.NguoiDungId == nguoiDungId,
                    cancellationToken);

            if (donHang == null)
            {
                return null;
            }

            var ketQua = ChuyenDoiDto(donHang, donHang.ChiTietDonHangs);

            var thanhToan = donHang.ThanhToans
                .OrderByDescending(x => x.NgayTao)
                .FirstOrDefault();

            if (thanhToan != null)
            {
                ketQua.CongThanhToan = thanhToan.CongThanhToan;
                ketQua.TrangThaiGiaoDichThanhToan = thanhToan.TrangThai;
                ketQua.SoTienThanhToan = thanhToan.SoTien;
            }

            if (donHang.VanChuyen != null)
            {
                ketQua.TrangThaiVanChuyen = donHang.VanChuyen.TrangThai;
                ketQua.DonViVanChuyen = donHang.VanChuyen.DonViVanChuyen;
                ketQua.MaVanDon = donHang.VanChuyen.MaVanDon;
            }

            ketQua.LichSuTrangThai = OrderHelper.MapLichSuTrangThai(donHang.LichSuTrangThaiDonHangs);
            return ketQua;
        }

        // =====================================================
        // 2. TAO DON HANG
        // =====================================================

        public async Task<DonHangResponseDto> TaoDonHangAsync(
            Guid nguoiDungId,
            TaoDonHangRequestDto request,
            CancellationToken cancellationToken)
        {
            KiemTraRequest(request);
            string phuongThucThanhToan = request.PhuongThucThanhToan.Trim().ToLowerInvariant();

            var ketQuaTx = await DbLockHelper.ThucThiTrongTransactionAsync(
                _context,
                async () =>
                {
                    await DbLockHelper.KhoaNguoiDungHoatDongAsync(
                        _context,
                        nguoiDungId,
                        () => new DonHangServiceException(403, "Tài khoản không tồn tại hoặc đã bị vô hiệu hóa."),
                        cancellationToken);

                    // Kiem tra idempotency truoc khi tao don moi
                    var donHangDaTonTai = await _context.DonHangs
                        .AsNoTracking()
                        .Include(x => x.ChiTietDonHangs)
                        .FirstOrDefaultAsync(
                            x => x.NguoiDungId == nguoiDungId && x.KhoaIdempotent == request.KhoaIdempotent,
                            cancellationToken);

                    if (donHangDaTonTai != null)
                    {
                        return (
                            DonHang: donHangDaTonTai,
                            ChiTiets: donHangDaTonTai.ChiTietDonHangs.ToList(),
                            DaTonTaiTruocDo: true);
                    }

                    var diaChi = await _context.DiaChiGiaoHangs
                        .AsNoTracking()
                        .FirstOrDefaultAsync(
                            x => x.Id == request.DiaChiGiaoHangId && x.NguoiDungId == nguoiDungId,
                            cancellationToken);

                    if (diaChi == null)
                    {
                        throw new DonHangServiceException(
                            404,
                            "Địa chỉ giao hàng không tồn tại hoặc không thuộc tài khoản của bạn.");
                    }

                    var gioHang = await _context.GioHangs
                        .FirstOrDefaultAsync(x => x.NguoiDungId == nguoiDungId, cancellationToken);

                    if (gioHang == null)
                    {
                        throw new DonHangServiceException(400, "Giỏ hàng của bạn đang trống.");
                    }

                    List<Guid>? danhSachIdDuocChon = LayDanhSachIdDuocChon(request.GioHangChiTietIds);

                    var danhSachBienTheId = await TaoQueryDongGioHang(gioHang.Id, danhSachIdDuocChon)
                        .AsNoTracking()
                        .Select(x => x.BienTheSanPhamId)
                        .Distinct()
                        .OrderBy(x => x)
                        .ToListAsync(cancellationToken);

                    if (danhSachBienTheId.Count == 0)
                    {
                        throw new DonHangServiceException(
                            400,
                            danhSachIdDuocChon != null
                                ? "Các sản phẩm bạn chọn không còn trong giỏ hàng."
                                : "Giỏ hàng của bạn đang trống.");
                    }

                    // Khoa theo thu tu Guid tang dan de giam nguy co deadlock.
                    foreach (Guid bienTheId in danhSachBienTheId)
                    {
                        var bienTheDaKhoa = await DbLockHelper.KhoaBienTheAsync(
                            _context,
                            bienTheId,
                            cancellationToken);

                        if (bienTheDaKhoa == null)
                        {
                            throw new DonHangServiceException(
                                409,
                                "Một biến thể sản phẩm trong giỏ hàng không còn tồn tại.");
                        }
                    }

                    var danhSachDongGioHang = await TaoQueryDongGioHang(gioHang.Id, danhSachIdDuocChon)
                        .Include(x => x.BienTheSanPham)
                            .ThenInclude(x => x.SanPham)
                        .Include(x => x.BienTheSanPham)
                            .ThenInclude(x => x.KichCo)
                        .Include(x => x.BienTheSanPham)
                            .ThenInclude(x => x.MauSac)
                        .ToListAsync(cancellationToken);

                    if (danhSachDongGioHang.Count == 0)
                    {
                        throw new DonHangServiceException(
                            400,
                            danhSachIdDuocChon != null
                                ? "Các sản phẩm bạn chọn không còn trong giỏ hàng."
                                : "Giỏ hàng của bạn đang trống.");
                    }

                    if (danhSachIdDuocChon != null && danhSachDongGioHang.Count != danhSachIdDuocChon.Count)
                    {
                        throw new DonHangServiceException(
                            409,
                            "Một hoặc nhiều sản phẩm bạn chọn không còn trong giỏ hàng. Vui lòng kiểm tra lại.");
                    }

                    var (danhSachChiTietDonHang, tongTienHang) = KiemTraVaTaoChiTietDonHang(danhSachDongGioHang);

                    decimal tienGiamGia = 0m;
                    decimal phiVanChuyen = 0m;
                    decimal tongThanhToan = tongTienHang - tienGiamGia + phiVanChuyen;
                    DateTimeOffset hienTai = DateTimeOffset.UtcNow;
                    Guid donHangId = Guid.NewGuid();
                    string maDonHang = TaoMaDonHang();

                    var donHang = new DonHang
                    {
                        Id = donHangId,
                        MaDonHang = maDonHang,
                        NguoiDungId = nguoiDungId,
                        MaGiamGiaId = null,
                        MaGiamGiaDaApDung = null,
                        TrangThai = "cho_xac_nhan",
                        TrangThaiThanhToan = "cho_thanh_toan",
                        PhuongThucThanhToan = phuongThucThanhToan,
                        TongTienHang = tongTienHang,
                        TienGiamGia = tienGiamGia,
                        PhiVanChuyen = phiVanChuyen,
                        TongThanhToan = tongThanhToan,
                        TienTe = "VND",
                        TenNguoiNhan = diaChi.TenNguoiNhan,
                        SoDienThoaiNhan = diaChi.SoDienThoai,
                        TinhThanhNhan = diaChi.TinhThanh,
                        QuanHuyenNhan = diaChi.QuanHuyen,
                        PhuongXaNhan = diaChi.PhuongXa,
                        DiaChiChiTietNhan = diaChi.DiaChiChiTiet,
                        GhiChuKhachHang = string.IsNullOrWhiteSpace(request.GhiChuKhachHang)
                            ? null
                            : request.GhiChuKhachHang.Trim(),
                        LyDoHuy = null,
                        KhoaIdempotent = request.KhoaIdempotent,
                        NgayTao = hienTai,
                        NgayCapNhat = hienTai
                    };

                    foreach (var chiTiet in danhSachChiTietDonHang)
                    {
                        chiTiet.DonHangId = donHangId;
                    }

                    var thanhToan = new ThanhToan
                    {
                        Id = Guid.NewGuid(),
                        DonHangId = donHangId,
                        CongThanhToan = phuongThucThanhToan == "chuyen_khoan" ? "vietqr" : null,
                        PhuongThuc = phuongThucThanhToan,
                        SoTien = tongThanhToan,
                        TienTe = "VND",
                        TrangThai = "cho_thanh_toan",
                        MaGiaoDichNhaCungCap = null,
                        KhoaIdempotent = null,
                        ThoiDiemThanhToan = null,
                        NgayTao = hienTai,
                        NgayCapNhat = hienTai
                    };

                    var vanChuyen = new VanChuyen
                    {
                        Id = Guid.NewGuid(),
                        DonHangId = donHangId,
                        DonViVanChuyen = null,
                        MaVanDon = null,
                        TrangThai = "cho_xu_ly",
                        ThoiDiemGuiHang = null,
                        ThoiDiemGiaoHang = null,
                        GhiChu = null,
                        NgayTao = hienTai,
                        NgayCapNhat = hienTai
                    };

                    var lichSuTrangThai = new LichSuTrangThaiDonHang
                    {
                        Id = Guid.NewGuid(),
                        DonHangId = donHangId,
                        TrangThaiCu = null,
                        TrangThaiMoi = "cho_xac_nhan",
                        NguoiThucHienId = nguoiDungId,
                        GhiChu = "Khách hàng tạo đơn hàng.",
                        NgayTao = hienTai
                    };

                    var danhSachLichSuTonKho = new List<LichSuTonKho>();
                    foreach (var dongGioHang in danhSachDongGioHang)
                    {
                        var bienThe = dongGioHang.BienTheSanPham;
                        bienThe.SoLuongTon -= dongGioHang.SoLuong;
                        bienThe.NgayCapNhat = hienTai;

                        danhSachLichSuTonKho.Add(new LichSuTonKho
                        {
                            Id = Guid.NewGuid(),
                            BienTheSanPhamId = bienThe.Id,
                            DonHangId = donHangId,
                            NguoiThucHienId = nguoiDungId,
                            SoLuongThayDoi = -dongGioHang.SoLuong,
                            LoaiGiaoDich = "dat_hang",
                            GhiChu = "Đặt hàng " + maDonHang,
                            NgayTao = hienTai
                        });
                    }

                    _context.DonHangs.Add(donHang);
                    _context.ChiTietDonHangs.AddRange(danhSachChiTietDonHang);
                    _context.ThanhToans.Add(thanhToan);
                    _context.VanChuyens.Add(vanChuyen);
                    _context.LichSuTrangThaiDonHangs.Add(lichSuTrangThai);
                    _context.LichSuTonKhos.AddRange(danhSachLichSuTonKho);
                    _context.GioHangChiTiets.RemoveRange(danhSachDongGioHang);
                    gioHang.NgayCapNhat = hienTai;

                    await _context.SaveChangesAsync(cancellationToken);

                    return (
                        DonHang: donHang,
                        ChiTiets: danhSachChiTietDonHang,
                        DaTonTaiTruocDo: false);
                },
                cancellationToken);

            // Gui email sau khi commit thanh cong de khong chan luong transaction.
            if (!ketQuaTx.DaTonTaiTruocDo)
            {
                await GuiEmailDonHangMoiAnToanAsync(nguoiDungId, ketQuaTx.DonHang, ketQuaTx.ChiTiets);
            }

            return ChuyenDoiDto(ketQuaTx.DonHang, ketQuaTx.ChiTiets);
        }

        // =====================================================
        // 3. LAY DANH SACH DON HANG CUA TOI
        // =====================================================

        public async Task<PhanTrangResponseDto<DonHangDanhSachResponseDto>> LayDanhSachCuaToiAsync(
            Guid nguoiDungId,
            int trang,
            int kichThuocTrang,
            string? trangThai,
            CancellationToken cancellationToken)
        {
            Func<string, Exception> taoLoi = msg => new DonHangServiceException(400, msg);
            PaginationHelper.KiemTraThamSo(trang, kichThuocTrang, 50, taoLoi);
            int soLuongBoQua = PaginationHelper.TinhViTriBoQua(
                trang,
                kichThuocTrang,
                taoLoi,
                "Số trang yêu cầu quá lớn.");

            var query = _context.DonHangs
                .AsNoTracking()
                .Where(x => x.NguoiDungId == nguoiDungId);

            string? trangThaiLoc = OrderHelper.ChuanHoaVaKiemTraTrangThaiLoc(trangThai, taoLoi);
            if (trangThaiLoc != null)
            {
                query = query.Where(x => x.TrangThai == trangThaiLoc);
            }

            int tongSoBanGhi = await query.CountAsync(cancellationToken);

            var danhSach = await query
                .OrderByDescending(x => x.NgayTao)
                .ThenByDescending(x => x.Id)
                .Skip(soLuongBoQua)
                .Take(kichThuocTrang)
                .Select(x => new DonHangDanhSachResponseDto
                {
                    Id = x.Id,
                    MaDonHang = x.MaDonHang,
                    TrangThai = x.TrangThai,
                    TrangThaiThanhToan = x.TrangThaiThanhToan,
                    PhuongThucThanhToan = x.PhuongThucThanhToan,
                    CongThanhToan = x.ThanhToans
                        .OrderByDescending(t => t.NgayTao)
                        .Select(t => t.CongThanhToan)
                        .FirstOrDefault(),
                    TongTienHang = x.TongTienHang,
                    TienGiamGia = x.TienGiamGia,
                    PhiVanChuyen = x.PhiVanChuyen,
                    TongThanhToan = x.TongThanhToan,
                    TenNguoiNhan = x.TenNguoiNhan,
                    SoLoaiSanPham = x.ChiTietDonHangs.Count(),
                    TongSoLuongSanPham = x.ChiTietDonHangs.Sum(ct => (int?)ct.SoLuong) ?? 0,
                    NgayTao = x.NgayTao
                })
                .ToListAsync(cancellationToken);

            return PaginationHelper.TaoKetQua(danhSach, trang, kichThuocTrang, tongSoBanGhi);
        }

        // =====================================================
        // PRIVATE HELPERS
        // =====================================================

        private IQueryable<GioHangChiTiet> TaoQueryDongGioHang(
            Guid gioHangId,
            List<Guid>? danhSachIdDuocChon)
        {
            var query = _context.GioHangChiTiets.Where(x => x.GioHangId == gioHangId);
            return danhSachIdDuocChon != null
                ? query.Where(x => danhSachIdDuocChon.Contains(x.Id))
                : query;
        }

        private static List<Guid>? LayDanhSachIdDuocChon(List<Guid>? gioHangChiTietIds)
        {
            if (gioHangChiTietIds == null)
            {
                return null;
            }

            var danhSach = gioHangChiTietIds
                .Where(id => id != Guid.Empty)
                .Distinct()
                .ToList();

            if (danhSach.Count == 0)
            {
                throw new DonHangServiceException(400, "Vui lòng chọn ít nhất một sản phẩm để đặt hàng.");
            }

            return danhSach;
        }

        private static (List<ChiTietDonHang> ChiTiets, decimal TongTienHang) KiemTraVaTaoChiTietDonHang(
            List<GioHangChiTiet> danhSachDongGioHang)
        {
            // Kiem tra ton kho theo tong so luong tung bien the truoc khi duyet tung dong gio hang.
            foreach (var nhomBienThe in danhSachDongGioHang.GroupBy(x => x.BienTheSanPhamId))
            {
                var bienTheNhom = nhomBienThe.First().BienTheSanPham;
                if (bienTheNhom == null || bienTheNhom.SanPham == null)
                {
                    continue;
                }

                if (bienTheNhom.SoLuongTon <= 0)
                {
                    throw new DonHangServiceException(
                        409,
                        "Sản phẩm \"" + bienTheNhom.SanPham.Ten +
                        "\" hiện tạm hết hàng. Vui lòng cập nhật lại giỏ hàng.");
                }

                int tongSoLuongBienThe = nhomBienThe.Sum(x => x.SoLuong);
                if (bienTheNhom.SoLuongTon < tongSoLuongBienThe)
                {
                    throw new DonHangServiceException(
                        409,
                        "Số lượng đặt mua của sản phẩm \"" + bienTheNhom.SanPham.Ten +
                        "\" đã vượt quá giới hạn hiện có. Vui lòng kiểm tra lại giỏ hàng.");
                }
            }

            decimal tongTienHang = 0m;
            var danhSachChiTiet = new List<ChiTietDonHang>();

            foreach (var dongGioHang in danhSachDongGioHang)
            {
                var bienThe = dongGioHang.BienTheSanPham;
                if (bienThe == null)
                {
                    throw new DonHangServiceException(409, "Một sản phẩm trong giỏ hàng không còn tồn tại.");
                }

                if (bienThe.SanPham == null)
                {
                    throw new DonHangServiceException(409, "Thông tin sản phẩm không còn tồn tại.");
                }

                if (!bienThe.DangBan || bienThe.SanPham.TrangThai != "dang_ban")
                {
                    throw new DonHangServiceException(
                        409,
                        "Sản phẩm \"" + bienThe.SanPham.Ten + "\" hiện không còn được kinh doanh.");
                }

                if (dongGioHang.SoLuong <= 0)
                {
                    throw new DonHangServiceException(400, "Số lượng sản phẩm trong giỏ hàng không hợp lệ.");
                }

                // Lay gia truc tiep tu database, khong tin du lieu gia tu frontend.
                decimal donGia = bienThe.GiaBan;
                decimal thanhTien = donGia * dongGioHang.SoLuong;
                tongTienHang += thanhTien;

                danhSachChiTiet.Add(new ChiTietDonHang
                {
                    Id = Guid.NewGuid(),
                    SanPhamId = bienThe.SanPhamId,
                    BienTheSanPhamId = bienThe.Id,
                    TenSanPham = bienThe.SanPham.Ten,
                    Sku = bienThe.Sku,
                    TenKichCo = bienThe.KichCo?.TenHienThi,
                    TenMauSac = bienThe.MauSac?.Ten,
                    SoLuong = dongGioHang.SoLuong,
                    DonGia = donGia,
                    TienGiamGia = 0m,
                    ThanhTien = thanhTien,
                    NgayTao = DateTimeOffset.UtcNow
                });
            }

            return (danhSachChiTiet, tongTienHang);
        }

        private async Task GuiEmailDonHangMoiAnToanAsync(
            Guid nguoiDungId,
            DonHang donHang,
            List<ChiTietDonHang> danhSachChiTietDonHang)
        {
            if (_emailService == null)
            {
                return;
            }

            try
            {
                var thongTinKhach = await _context.NguoiDungs
                    .AsNoTracking()
                    .Where(x => x.Id == nguoiDungId)
                    .Select(x => new { x.Email, x.HoTen })
                    .FirstOrDefaultAsync(CancellationToken.None);

                if (thongTinKhach == null || string.IsNullOrWhiteSpace(thongTinKhach.Email))
                {
                    return;
                }

                string diaChiDayDu = string.Join(
                    ", ",
                    new[]
                    {
                        donHang.DiaChiChiTietNhan,
                        donHang.PhuongXaNhan,
                        donHang.QuanHuyenNhan,
                        donHang.TinhThanhNhan
                    }.Where(x => !string.IsNullOrWhiteSpace(x)));

                var emailDto = new ThongBaoEmailDonHangDto
                {
                    DonHangId = donHang.Id,
                    EmailNhan = thongTinKhach.Email,
                    TenKhachHang = thongTinKhach.HoTen,
                    MaDonHang = donHang.MaDonHang,
                    PhuongThucThanhToan = donHang.PhuongThucThanhToan,
                    TrangThai = donHang.TrangThai,
                    TrangThaiThanhToan = donHang.TrangThaiThanhToan,
                    TongTienHang = donHang.TongTienHang,
                    TienGiamGia = donHang.TienGiamGia,
                    PhiVanChuyen = donHang.PhiVanChuyen,
                    TongThanhToan = donHang.TongThanhToan,
                    TenNguoiNhan = donHang.TenNguoiNhan,
                    SoDienThoaiNhan = donHang.SoDienThoaiNhan,
                    DiaChiDayDu = diaChiDayDu,
                    GhiChuKhachHang = donHang.GhiChuKhachHang,
                    NgayTao = donHang.NgayTao,
                    ChiTiets = danhSachChiTietDonHang
                        .Select(ct => new ThongBaoEmailSanPhamDto
                        {
                            TenSanPham = ct.TenSanPham,
                            TenKichCo = ct.TenKichCo,
                            TenMauSac = ct.TenMauSac,
                            SoLuong = ct.SoLuong,
                            DonGia = ct.DonGia,
                            ThanhTien = ct.ThanhTien
                        })
                        .ToList()
                };

                await _emailService.GuiEmailDonHangMoiAsync(emailDto, CancellationToken.None);
            }
            catch (Exception emailEx)
            {
                _logger?.LogWarning(
                    emailEx,
                    "Lỗi không chặn luồng khi gửi email đơn hàng mới {MaDonHang}.",
                    donHang.MaDonHang);
            }
        }

        private static void KiemTraRequest(TaoDonHangRequestDto request)
        {
            if (request == null)
            {
                throw new DonHangServiceException(400, "Dữ liệu đặt hàng không hợp lệ.");
            }

            if (request.DiaChiGiaoHangId == Guid.Empty)
            {
                throw new DonHangServiceException(400, "Vui lòng chọn địa chỉ giao hàng.");
            }

            if (request.KhoaIdempotent == Guid.Empty)
            {
                throw new DonHangServiceException(400, "Mã chống tạo đơn hàng trùng không hợp lệ.");
            }

            if (string.IsNullOrWhiteSpace(request.PhuongThucThanhToan))
            {
                throw new DonHangServiceException(400, "Vui lòng chọn phương thức thanh toán.");
            }

            string phuongThuc = request.PhuongThucThanhToan.Trim().ToLowerInvariant();
            if (phuongThuc != "cod" && phuongThuc != "chuyen_khoan")
            {
                throw new DonHangServiceException(
                    400,
                    "Phương thức thanh toán không được hỗ trợ. Chỉ hỗ trợ COD hoặc chuyển khoản ngân hàng (VietQR).");
            }
        }

        private static string TaoMaDonHang()
        {
            string thoiGian = DateTime.UtcNow.ToString("yyyyMMddHHmmss");
            string maNgauNhien = Guid.NewGuid().ToString("N").Substring(0, 10).ToUpperInvariant();
            return "DH" + thoiGian + maNgauNhien;
        }

        private DonHangResponseDto ChuyenDoiDto(
            DonHang donHang,
            IEnumerable<ChiTietDonHang> danhSachChiTiet)
        {
            return new DonHangResponseDto
            {
                Id = donHang.Id,
                MaDonHang = donHang.MaDonHang,
                TrangThai = donHang.TrangThai,
                TrangThaiThanhToan = donHang.TrangThaiThanhToan,
                PhuongThucThanhToan = donHang.PhuongThucThanhToan,
                CongThanhToan = donHang.ThanhToans
                    .OrderByDescending(x => x.NgayTao)
                    .Select(x => x.CongThanhToan)
                    .FirstOrDefault()
                    ?? (donHang.PhuongThucThanhToan == "chuyen_khoan" ? "vietqr" : null),
                ThongTinVietQr = TaoThongTinVietQr(donHang),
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
                NgayTao = donHang.NgayTao,
                ChiTietDonHangs = OrderHelper.MapChiTietDonHangs(danhSachChiTiet)
            };
        }

        private VietQrInfoDto? TaoThongTinVietQr(DonHang donHang)
        {
            if (!string.Equals(donHang.PhuongThucThanhToan, "chuyen_khoan", StringComparison.OrdinalIgnoreCase))
            {
                return null;
            }

            string maNganHang = LayGiaTriHoacMacDinh(_vietQrOptions.MaNganHang, "VCB");
            string tenNganHang = LayGiaTriHoacMacDinh(_vietQrOptions.TenNganHang, "Vietcombank");
            string soTaiKhoan = LayGiaTriHoacMacDinh(_vietQrOptions.SoTaiKhoan, "1060862045");
            string chuTaiKhoan = LayGiaTriHoacMacDinh(_vietQrOptions.ChuTaiKhoan, "TRAN MINH SI");
            string template = LayGiaTriHoacMacDinh(_vietQrOptions.Template, "compact2");

            long soTien = Convert.ToInt64(
                decimal.Round(donHang.TongThanhToan, 0, MidpointRounding.AwayFromZero));
            string noiDung = donHang.MaDonHang;

            string qrUrl =
                $"https://img.vietqr.io/image/{Uri.EscapeDataString(maNganHang)}-{Uri.EscapeDataString(soTaiKhoan)}-{Uri.EscapeDataString(template)}.png" +
                $"?amount={soTien.ToString(CultureInfo.InvariantCulture)}" +
                $"&addInfo={Uri.EscapeDataString(noiDung)}" +
                $"&accountName={Uri.EscapeDataString(chuTaiKhoan)}";

            return new VietQrInfoDto
            {
                MaNganHang = maNganHang,
                TenNganHang = tenNganHang,
                SoTaiKhoan = soTaiKhoan,
                ChuTaiKhoan = chuTaiKhoan,
                SoTien = soTien,
                NoiDungChuyenKhoan = noiDung,
                QrUrl = qrUrl
            };
        }

        private static string LayGiaTriHoacMacDinh(string? giaTri, string macDinh) =>
            string.IsNullOrWhiteSpace(giaTri) ? macDinh : giaTri.Trim();
    }
}
