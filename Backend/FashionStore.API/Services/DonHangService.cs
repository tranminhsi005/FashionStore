
using System.Globalization;
using FashionStore.API.Configurations;
using FashionStore.API.Data;
using FashionStore.API.DTOs.Common;
using FashionStore.API.DTOs.Email;
using FashionStore.API.DTOs.Orders;
using FashionStore.API.DTOs.Payments;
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
        // 3. LAY CHI TIET DON HANG CUA TOI
        // =====================================================

        public async Task<DonHangResponseDto?> LayChiTietCuaToiAsync(
            Guid nguoiDungId,
            Guid donHangId,
            CancellationToken cancellationToken)
        {
            var donHang = await _context.DonHangs
                .AsNoTracking()

                // Chi tiết sản phẩm trong đơn hàng
                .Include(x => x.ChiTietDonHangs)

                // Thông tin thanh toán
                .Include(x => x.ThanhToans)

                // Thông tin vận chuyển
                .Include(x => x.VanChuyen)

                // Lịch sử trạng thái đơn hàng
                .Include(x => x.LichSuTrangThaiDonHangs)

                .AsSplitQuery()

                // Điều kiện quan trọng:
                // Đơn hàng phải thuộc đúng người dùng đang đăng nhập.
                .FirstOrDefaultAsync(
                    x =>
                        x.Id == donHangId &&
                        x.NguoiDungId == nguoiDungId,
                    cancellationToken
                );


            if (donHang == null)
            {
                return null;
            }


            // -------------------------------------------------
            // CHUYEN DOI THONG TIN DON HANG
            // -------------------------------------------------

            var ketQua = ChuyenDoiDto(
                donHang,
                donHang.ChiTietDonHangs
            );


            // -------------------------------------------------
            // THONG TIN THANH TOAN
            // -------------------------------------------------

            var thanhToan = donHang.ThanhToans
                .OrderByDescending(x => x.NgayTao)
                .FirstOrDefault();

            if (thanhToan != null)
            {
                ketQua.CongThanhToan =
                    thanhToan.CongThanhToan;

                ketQua.TrangThaiGiaoDichThanhToan =
                    thanhToan.TrangThai;

                ketQua.SoTienThanhToan =
                    thanhToan.SoTien;
            }


            // -------------------------------------------------
            // THONG TIN VAN CHUYEN
            // -------------------------------------------------

            if (donHang.VanChuyen != null)
            {
                ketQua.TrangThaiVanChuyen =
                    donHang.VanChuyen.TrangThai;

                ketQua.DonViVanChuyen =
                    donHang.VanChuyen.DonViVanChuyen;

                ketQua.MaVanDon =
                    donHang.VanChuyen.MaVanDon;
            }


            // -------------------------------------------------
            // LICH SU TRANG THAI
            // -------------------------------------------------

            ketQua.LichSuTrangThai = donHang.LichSuTrangThaiDonHangs

                .OrderBy(x => x.NgayTao)

                .Select(x => new LichSuDonHangResponseDto
                {
                    TrangThaiCu = x.TrangThaiCu,

                    TrangThaiMoi = x.TrangThaiMoi,

                    GhiChu = x.GhiChu,

                    NgayTao = x.NgayTao
                })

                .ToList();


            return ketQua;
        }


        // =====================================================
        // 1. TAO DON HANG
        // =====================================================

        public async Task<DonHangResponseDto> TaoDonHangAsync(
            Guid nguoiDungId,
            TaoDonHangRequestDto request,
            CancellationToken cancellationToken)
        {
            KiemTraRequest(request);

            string phuongThucThanhToan =
                request.PhuongThucThanhToan.Trim().ToLowerInvariant();

            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    cancellationToken
                );

            try
            {
                // -------------------------------------------------
                // BUOC 1: KHOA NGUOI DUNG
                // -------------------------------------------------

                await KhoaNguoiDungAsync(
                    nguoiDungId,
                    cancellationToken
                );


                // -------------------------------------------------
                // BUOC 2: KIEM TRA IDEMPOTENCY
                // -------------------------------------------------

                var donHangDaTonTai = await _context.DonHangs
                    .AsNoTracking()
                    .Include(x => x.ChiTietDonHangs)
                    .FirstOrDefaultAsync(
                        x =>
                            x.NguoiDungId == nguoiDungId &&
                            x.KhoaIdempotent == request.KhoaIdempotent,
                        cancellationToken
                    );

                if (donHangDaTonTai != null)
                {
                    await transaction.CommitAsync(cancellationToken);

                    return ChuyenDoiDto(
                        donHangDaTonTai,
                        donHangDaTonTai.ChiTietDonHangs
                    );
                }


                // -------------------------------------------------
                // BUOC 3: KIEM TRA DIA CHI GIAO HANG
                // -------------------------------------------------

                var diaChi = await _context.DiaChiGiaoHangs
                    .AsNoTracking()
                    .FirstOrDefaultAsync(
                        x =>
                            x.Id == request.DiaChiGiaoHangId &&
                            x.NguoiDungId == nguoiDungId,
                        cancellationToken
                    );

                if (diaChi == null)
                {
                    throw new DonHangServiceException(
                        404,
                        "Địa chỉ giao hàng không tồn tại hoặc không thuộc tài khoản của bạn."
                    );
                }


                // -------------------------------------------------
                // BUOC 4: KIEM TRA GIO HANG
                // -------------------------------------------------

                var gioHang = await _context.GioHangs
                    .FirstOrDefaultAsync(
                        x => x.NguoiDungId == nguoiDungId,
                        cancellationToken
                    );

                if (gioHang == null)
                {
                    throw new DonHangServiceException(
                        400,
                        "Giỏ hàng của bạn đang trống."
                    );
                }


                // Lấy danh sách ID biến thể trong giỏ hàng.
                // Nếu khách chỉ chọn một số dòng sản phẩm (GioHangChiTietIds),
                // chỉ khóa và đặt hàng các dòng đã chọn.

                List<Guid>? danhSachIdDuocChon = null;

                if (request.GioHangChiTietIds != null)
                {
                    danhSachIdDuocChon = request.GioHangChiTietIds
                        .Where(id => id != Guid.Empty)
                        .Distinct()
                        .ToList();

                    if (danhSachIdDuocChon.Count == 0)
                    {
                        throw new DonHangServiceException(
                            400,
                            "Vui lòng chọn ít nhất một sản phẩm để đặt hàng."
                        );
                    }
                }

                var queryDongGioHang = _context.GioHangChiTiets
                    .Where(x => x.GioHangId == gioHang.Id);

                if (danhSachIdDuocChon != null)
                {
                    queryDongGioHang = queryDongGioHang
                        .Where(x => danhSachIdDuocChon.Contains(x.Id));
                }

                var danhSachBienTheId = await queryDongGioHang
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
                            : "Giỏ hàng của bạn đang trống."
                    );
                }


                // -------------------------------------------------
                // BUOC 5: KHOA CAC BIEN THE SAN PHAM
                // -------------------------------------------------

                // Khóa theo thứ tự Guid tăng dần để giảm nguy cơ
                // deadlock khi nhiều khách cùng đặt các sản phẩm.

                foreach (Guid bienTheId in danhSachBienTheId)
                {
                    await KhoaBienTheAsync(
                        bienTheId,
                        cancellationToken
                    );
                }


                // -------------------------------------------------
                // BUOC 6: DOC LAI CHI TIET GIO HANG
                // -------------------------------------------------

                var queryChiTietDaKhoa = _context.GioHangChiTiets
                    .Where(x => x.GioHangId == gioHang.Id);

                if (danhSachIdDuocChon != null)
                {
                    queryChiTietDaKhoa = queryChiTietDaKhoa
                        .Where(x => danhSachIdDuocChon.Contains(x.Id));
                }

                var danhSachDongGioHang =
                    await queryChiTietDaKhoa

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
                            : "Giỏ hàng của bạn đang trống."
                    );
                }

                if (danhSachIdDuocChon != null &&
                    danhSachDongGioHang.Count != danhSachIdDuocChon.Count)
                {
                    throw new DonHangServiceException(
                        409,
                        "Một hoặc nhiều sản phẩm bạn chọn không còn trong giỏ hàng. Vui lòng kiểm tra lại."
                    );
                }


                // -------------------------------------------------
                // BUOC 7: KIEM TRA SAN PHAM VA TON KHO
                // -------------------------------------------------

                decimal tongTienHang = 0m;

                var danhSachChiTietDonHang =
                    new List<ChiTietDonHang>();

                foreach (var nhomBienThe in danhSachDongGioHang.GroupBy(x => x.BienTheSanPhamId))
                {
                    var bienTheNhom = nhomBienThe.First().BienTheSanPham;
                    int tongSoLuongBienThe = nhomBienThe.Sum(x => x.SoLuong);

                    if (bienTheNhom == null || bienTheNhom.SanPham == null)
                    {
                        continue;
                    }

                    if (bienTheNhom.SoLuongTon <= 0)
                    {
                        throw new DonHangServiceException(
                            409,
                            "Sản phẩm \"" +
                            bienTheNhom.SanPham.Ten +
                            "\" hiện tạm hết hàng. Vui lòng cập nhật lại giỏ hàng."
                        );
                    }

                    if (bienTheNhom.SoLuongTon < tongSoLuongBienThe)
                    {
                        throw new DonHangServiceException(
                            409,
                            "Số lượng đặt mua của sản phẩm \"" +
                            bienTheNhom.SanPham.Ten +
                            "\" đã vượt quá giới hạn hiện có. Vui lòng kiểm tra lại giỏ hàng."
                        );
                    }
                }

                foreach (var dongGioHang in danhSachDongGioHang)
                {
                    var bienThe = dongGioHang.BienTheSanPham;

                    if (bienThe == null)
                    {
                        throw new DonHangServiceException(
                            409,
                            "Một sản phẩm trong giỏ hàng không còn tồn tại."
                        );
                    }

                    if (bienThe.SanPham == null)
                    {
                        throw new DonHangServiceException(
                            409,
                            "Thông tin sản phẩm không còn tồn tại."
                        );
                    }

                    if (!bienThe.DangBan ||
                        bienThe.SanPham.TrangThai != "dang_ban")
                    {
                        throw new DonHangServiceException(
                            409,
                            "Sản phẩm \"" +
                            bienThe.SanPham.Ten +
                            "\" hiện không còn được kinh doanh."
                        );
                    }

                    if (dongGioHang.SoLuong <= 0)
                    {
                        throw new DonHangServiceException(
                            400,
                            "Số lượng sản phẩm trong giỏ hàng không hợp lệ."
                        );
                    }

                    if (bienThe.SoLuongTon <= 0)
                    {
                        throw new DonHangServiceException(
                            409,
                            "Sản phẩm \"" +
                            bienThe.SanPham.Ten +
                            "\" hiện tạm hết hàng. Vui lòng cập nhật lại giỏ hàng."
                        );
                    }

                    if (bienThe.SoLuongTon < dongGioHang.SoLuong)
                    {
                        throw new DonHangServiceException(
                            409,
                            "Số lượng đặt mua của sản phẩm \"" +
                            bienThe.SanPham.Ten +
                            "\" đã vượt quá giới hạn hiện có. Vui lòng kiểm tra lại giỏ hàng."
                        );
                    }


                    // Lấy giá trực tiếp từ database.
                    // Không sử dụng giá do frontend gửi lên.

                    decimal donGia = bienThe.GiaBan;

                    decimal thanhTien =
                        donGia * dongGioHang.SoLuong;

                    tongTienHang += thanhTien;


                    // Tạo snapshot chi tiết đơn hàng.

                    var chiTiet = new ChiTietDonHang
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
                    };

                    danhSachChiTietDonHang.Add(chiTiet);
                }


                // -------------------------------------------------
                // BUOC 8: TINH TONG TIEN
                // -------------------------------------------------

                decimal tienGiamGia = 0m;

                // Chưa tích hợp cấu hình phí vận chuyển.
                decimal phiVanChuyen = 0m;

                decimal tongThanhToan =
                    tongTienHang -
                    tienGiamGia +
                    phiVanChuyen;


                // -------------------------------------------------
                // BUOC 9: TAO DON HANG
                // -------------------------------------------------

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

                    // Lưu snapshot địa chỉ tại thời điểm đặt hàng.

                    TenNguoiNhan = diaChi.TenNguoiNhan,

                    SoDienThoaiNhan = diaChi.SoDienThoai,

                    TinhThanhNhan = diaChi.TinhThanh,

                    QuanHuyenNhan = diaChi.QuanHuyen,

                    PhuongXaNhan = diaChi.PhuongXa,

                    DiaChiChiTietNhan = diaChi.DiaChiChiTiet,

                    GhiChuKhachHang =
                        string.IsNullOrWhiteSpace(request.GhiChuKhachHang)
                            ? null
                            : request.GhiChuKhachHang.Trim(),

                    LyDoHuy = null,

                    KhoaIdempotent = request.KhoaIdempotent,

                    NgayTao = hienTai,

                    NgayCapNhat = hienTai
                };


                // -------------------------------------------------
                // BUOC 10: GAN ID DON HANG VAO CHI TIET
                // -------------------------------------------------

                foreach (var chiTiet in danhSachChiTietDonHang)
                {
                    chiTiet.DonHangId = donHangId;
                }


                // -------------------------------------------------
                // BUOC 11: TAO BAN GHI THANH TOAN
                // -------------------------------------------------

                var thanhToan = new ThanhToan
                {
                    Id = Guid.NewGuid(),

                    DonHangId = donHangId,

                    CongThanhToan = phuongThucThanhToan == "chuyen_khoan" ? "vietqr" : null,

                    PhuongThuc = phuongThucThanhToan,

                    SoTien = tongThanhToan,

                    TienTe = "VND",

                    // Chưa xác nhận đã nhận được tiền.

                    TrangThai = "cho_thanh_toan",

                    MaGiaoDichNhaCungCap = null,

                    KhoaIdempotent = null,

                    ThoiDiemThanhToan = null,

                    NgayTao = hienTai,

                    NgayCapNhat = hienTai
                };


                // -------------------------------------------------
                // BUOC 12: TAO BAN GHI VAN CHUYEN
                // -------------------------------------------------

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


                // -------------------------------------------------
                // BUOC 13: TAO LICH SU TRANG THAI DON HANG
                // -------------------------------------------------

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


                // -------------------------------------------------
                // BUOC 14: TRU TON KHO VA GHI LICH SU TON KHO
                // -------------------------------------------------

                var danhSachLichSuTonKho =
                    new List<LichSuTonKho>();

                foreach (var dongGioHang in danhSachDongGioHang)
                {
                    var bienThe = dongGioHang.BienTheSanPham;

                    // Trừ số lượng tồn kho.

                    bienThe.SoLuongTon -= dongGioHang.SoLuong;

                    bienThe.NgayCapNhat = hienTai;


                    // Ghi lịch sử giao dịch kho.

                    var lichSuTonKho = new LichSuTonKho
                    {
                        Id = Guid.NewGuid(),

                        BienTheSanPhamId = bienThe.Id,

                        DonHangId = donHangId,

                        NguoiThucHienId = nguoiDungId,

                        // Số âm biểu thị xuất kho.

                        SoLuongThayDoi = -dongGioHang.SoLuong,

                        LoaiGiaoDich = "dat_hang",

                        GhiChu = "Đặt hàng " + maDonHang,

                        NgayTao = hienTai
                    };

                    danhSachLichSuTonKho.Add(lichSuTonKho);
                }


                // -------------------------------------------------
                // BUOC 15: THEM DU LIEU VAO DATABASE
                // -------------------------------------------------

                _context.DonHangs.Add(donHang);

                _context.ChiTietDonHangs.AddRange(
                    danhSachChiTietDonHang
                );

                _context.ThanhToans.Add(thanhToan);

                _context.VanChuyens.Add(vanChuyen);

                _context.LichSuTrangThaiDonHangs.Add(
                    lichSuTrangThai
                );

                _context.LichSuTonKhos.AddRange(
                    danhSachLichSuTonKho
                );


                // -------------------------------------------------
                // BUOC 16: XOA GIO HANG SAU KHI DAT HANG
                // -------------------------------------------------

                _context.GioHangChiTiets.RemoveRange(
                    danhSachDongGioHang
                );

                gioHang.NgayCapNhat = hienTai;


                // -------------------------------------------------
                // BUOC 17: LUU VA COMMIT TRANSACTION
                // -------------------------------------------------

                await _context.SaveChangesAsync(cancellationToken);

                await transaction.CommitAsync(cancellationToken);


                // -------------------------------------------------
                // BUOC 17B: GUI EMAIL XAC NHAN DON HANG (KHONG CHAN LUONG)
                // -------------------------------------------------

                if (_emailService != null)
                {
                    try
                    {
                        var thongTinKhach = await _context.NguoiDungs
                            .AsNoTracking()
                            .Where(x => x.Id == nguoiDungId)
                            .Select(x => new { x.Email, x.HoTen })
                            .FirstOrDefaultAsync(CancellationToken.None);

                        if (thongTinKhach != null &&
                            !string.IsNullOrWhiteSpace(thongTinKhach.Email))
                        {
                            string diaChiDayDu = string.Join(
                                ", ",
                                new[]
                                {
                                    donHang.DiaChiChiTietNhan,
                                    donHang.PhuongXaNhan,
                                    donHang.QuanHuyenNhan,
                                    donHang.TinhThanhNhan
                                }.Where(x => !string.IsNullOrWhiteSpace(x))
                            );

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

                            await _emailService.GuiEmailDonHangMoiAsync(
                                emailDto,
                                CancellationToken.None
                            );
                        }
                    }
                    catch (Exception emailEx)
                    {
                        _logger?.LogWarning(
                            emailEx,
                            "Lỗi không chặn luồng khi gửi email đơn hàng mới {MaDonHang}.",
                            donHang.MaDonHang
                        );
                    }
                }


                // -------------------------------------------------
                // BUOC 18: TRA RESPONSE
                // -------------------------------------------------

                return ChuyenDoiDto(
                    donHang,
                    danhSachChiTietDonHang
                );
            }
            catch
            {
                await transaction.RollbackAsync(
                    CancellationToken.None
                );

                throw;
            }
        }


        // =====================================================
        // 2. LAY DANH SACH DON HANG CUA TOI
        // =====================================================

        public async Task<PhanTrangResponseDto<DonHangDanhSachResponseDto>>
            LayDanhSachCuaToiAsync(
                Guid nguoiDungId,
                int trang,
                int kichThuocTrang,
                string? trangThai,
                CancellationToken cancellationToken)
        {
            // -------------------------------------------------
            // KIEM TRA THAM SO PHAN TRANG
            // -------------------------------------------------

            if (trang < 1)
            {
                throw new DonHangServiceException(
                    400,
                    "Số trang phải lớn hơn hoặc bằng 1."
                );
            }

            if (kichThuocTrang < 1 || kichThuocTrang > 50)
            {
                throw new DonHangServiceException(
                    400,
                    "Kích thước trang phải từ 1 đến 50."
                );
            }

            long soLuongBoQua =
                (long)(trang - 1) * kichThuocTrang;

            if (soLuongBoQua > int.MaxValue)
            {
                throw new DonHangServiceException(
                    400,
                    "Số trang yêu cầu quá lớn."
                );
            }


            // -------------------------------------------------
            // TAO QUERY DON HANG
            // -------------------------------------------------

            var query = _context.DonHangs
                .AsNoTracking()
                .Where(x => x.NguoiDungId == nguoiDungId);


            // -------------------------------------------------
            // LOC THEO TRANG THAI
            // -------------------------------------------------

            if (!string.IsNullOrWhiteSpace(trangThai))
            {
                trangThai = trangThai.Trim().ToLowerInvariant();

                string[] cacTrangThaiHopLe =
                {
            "cho_xac_nhan",
            "da_xac_nhan",
            "dang_chuan_bi",
            "dang_giao",
            "da_giao",
            "da_huy"
        };

                if (!cacTrangThaiHopLe.Contains(trangThai))
                {
                    throw new DonHangServiceException(
                        400,
                        "Trạng thái đơn hàng không hợp lệ."
                    );
                }

                query = query.Where(x => x.TrangThai == trangThai);
            }


            // -------------------------------------------------
            // DEM TONG SO DON HANG
            // -------------------------------------------------

            int tongSoBanGhi = await query.CountAsync(
                cancellationToken
            );


            // -------------------------------------------------
            // LAY DANH SACH DON HANG THEO TRANG
            // -------------------------------------------------

            var danhSach = await query

                .OrderByDescending(x => x.NgayTao)

                .ThenByDescending(x => x.Id)

                .Skip((int)soLuongBoQua)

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

                    TongSoLuongSanPham =
                        x.ChiTietDonHangs.Sum(ct => (int?)ct.SoLuong) ?? 0,

                    NgayTao = x.NgayTao
                })

                .ToListAsync(cancellationToken);


            // -------------------------------------------------
            // TINH TONG SO TRANG
            // -------------------------------------------------

            int tongSoTrang = (int)Math.Ceiling(
                tongSoBanGhi / (double)kichThuocTrang
            );


            // -------------------------------------------------
            // TRA RESPONSE PHAN TRANG
            // -------------------------------------------------

            return new PhanTrangResponseDto<DonHangDanhSachResponseDto>
            {
                Items = danhSach,

                Trang = trang,

                KichThuocTrang = kichThuocTrang,

                TongSoBanGhi = tongSoBanGhi,

                TongSoTrang = tongSoTrang
            };
        }


        // =====================================================
        // 2. KHOA NGUOI DUNG
        // =====================================================


        private async Task KhoaNguoiDungAsync(
            Guid nguoiDungId,
            CancellationToken cancellationToken)
        {
            var danhSachNguoiDung = await _context.NguoiDungs
                .FromSqlInterpolated(
                    $"SELECT * FROM public.nguoi_dung WHERE id = {nguoiDungId} FOR UPDATE"
                )
                .AsNoTracking()
                .ToListAsync(cancellationToken);

            var nguoiDung = danhSachNguoiDung.FirstOrDefault();

            if (nguoiDung == null || !nguoiDung.DangHoatDong)
            {
                throw new DonHangServiceException(
                    403,
                    "Tài khoản không tồn tại hoặc đã bị vô hiệu hóa."
                );
            }
        }



        // =====================================================
        // 3. KHOA BIEN THE SAN PHAM
        // =====================================================

        private async Task KhoaBienTheAsync(
            Guid bienTheId,
            CancellationToken cancellationToken)
        {
            var danhSach = await _context.BienTheSanPhams
                .FromSqlInterpolated(
                    $"SELECT * FROM public.bien_the_san_pham WHERE id = {bienTheId} FOR UPDATE"
                )
                .ToListAsync(cancellationToken);

            if (danhSach.Count == 0)
            {
                throw new DonHangServiceException(
                    409,
                    "Một biến thể sản phẩm trong giỏ hàng không còn tồn tại."
                );
            }
        }


        // =====================================================
        // 4. KIEM TRA REQUEST
        // =====================================================

        private static void KiemTraRequest(
            TaoDonHangRequestDto request)
        {
            if (request == null)
            {
                throw new DonHangServiceException(
                    400,
                    "Dữ liệu đặt hàng không hợp lệ."
                );
            }

            if (request.DiaChiGiaoHangId == Guid.Empty)
            {
                throw new DonHangServiceException(
                    400,
                    "Vui lòng chọn địa chỉ giao hàng."
                );
            }

            if (request.KhoaIdempotent == Guid.Empty)
            {
                throw new DonHangServiceException(
                    400,
                    "Mã chống tạo đơn hàng trùng không hợp lệ."
                );
            }

            if (string.IsNullOrWhiteSpace(
                request.PhuongThucThanhToan))
            {
                throw new DonHangServiceException(
                    400,
                    "Vui lòng chọn phương thức thanh toán."
                );
            }

            string phuongThuc =
                request.PhuongThucThanhToan.Trim().ToLowerInvariant();

            if (phuongThuc != "cod" && phuongThuc != "chuyen_khoan")
            {
                throw new DonHangServiceException(
                    400,
                    "Phương thức thanh toán không được hỗ trợ. Chỉ hỗ trợ COD hoặc chuyển khoản ngân hàng (VietQR)."
                );
            }
        }


        // =====================================================
        // 5. TAO MA DON HANG
        // =====================================================

        private static string TaoMaDonHang()
        {
            string thoiGian = DateTime.UtcNow.ToString(
                "yyyyMMddHHmmss"
            );

            string maNgauNhien = Guid.NewGuid()
                .ToString("N")
                .Substring(0, 10)
                .ToUpperInvariant();

            return "DH" + thoiGian + maNgauNhien;
        }


        // =====================================================
        // 6. CHUYEN DOI RESPONSE DTO
        // =====================================================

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

                ChiTietDonHangs = danhSachChiTiet
                    .Select(x => new DonHangChiTietResponseDto
                    {
                        Id = x.Id,

                        SanPhamId = x.SanPhamId,

                        BienTheSanPhamId = x.BienTheSanPhamId,

                        TenSanPham = x.TenSanPham,

                        Sku = x.Sku,

                        TenKichCo = x.TenKichCo,

                        TenMauSac = x.TenMauSac,

                        SoLuong = x.SoLuong,

                        DonGia = x.DonGia,

                        TienGiamGia = x.TienGiamGia,

                        ThanhTien = x.ThanhTien
                    })
                    .ToList()
            };
        }

        private VietQrInfoDto? TaoThongTinVietQr(DonHang donHang)
        {
            if (!string.Equals(donHang.PhuongThucThanhToan, "chuyen_khoan", StringComparison.OrdinalIgnoreCase))
            {
                return null;
            }

            string maNganHang = string.IsNullOrWhiteSpace(_vietQrOptions.MaNganHang)
                ? "VCB"
                : _vietQrOptions.MaNganHang.Trim();
            string tenNganHang = string.IsNullOrWhiteSpace(_vietQrOptions.TenNganHang)
                ? "Vietcombank"
                : _vietQrOptions.TenNganHang.Trim();
            string soTaiKhoan = string.IsNullOrWhiteSpace(_vietQrOptions.SoTaiKhoan)
                ? "1060862045"
                : _vietQrOptions.SoTaiKhoan.Trim();
            string chuTaiKhoan = string.IsNullOrWhiteSpace(_vietQrOptions.ChuTaiKhoan)
                ? "TRAN MINH SI"
                : _vietQrOptions.ChuTaiKhoan.Trim();
            string template = string.IsNullOrWhiteSpace(_vietQrOptions.Template)
                ? "compact2"
                : _vietQrOptions.Template.Trim();

            long soTien = Convert.ToInt64(
                decimal.Round(donHang.TongThanhToan, 0, MidpointRounding.AwayFromZero)
            );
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
    }
}
