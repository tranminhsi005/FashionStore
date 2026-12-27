using FashionStore.API.Data;
using FashionStore.API.DTOs.Cart;
using FashionStore.API.Helpers;
using FashionStore.API.Interfaces;
using FashionStore.API.Models.Entities;
using Microsoft.EntityFrameworkCore;

namespace FashionStore.API.Services
{
    public class GioHangService : IGioHangService
    {
        private readonly AppDbContext _context;
        private readonly ISupabaseStorageService _storage;

        public GioHangService(
            AppDbContext context,
            ISupabaseStorageService storage)
        {
            _context = context;
            _storage = storage;
        }

        public Task<GioHangResponseDto> LayGioHangAsync(
            Guid nguoiDungId,
            CancellationToken cancellationToken)
        {
            return DbLockHelper.ThucThiTrongTransactionAsync(
                _context,
                async () =>
                {
                    var gioHang = await LayHoacTaoGioHangDaKhoaAsync(
                        nguoiDungId, cancellationToken);

                    // Tu dong ha so luong trong gio neu ton kho thuc te da giam xuong thap hon.
                    var dongGioHangs = await _context.GioHangChiTiets
                        .Include(x => x.BienTheSanPham)
                        .Where(x => x.GioHangId == gioHang.Id)
                        .ToListAsync(cancellationToken);

                    DateTimeOffset hienTai = DateTimeOffset.UtcNow;
                    bool daDieuChinh = false;

                    foreach (var dong in dongGioHangs)
                    {
                        if (dong.BienTheSanPham != null &&
                            dong.BienTheSanPham.SoLuongTon > 0 &&
                            dong.SoLuong > dong.BienTheSanPham.SoLuongTon)
                        {
                            dong.SoLuong = dong.BienTheSanPham.SoLuongTon;
                            dong.NgayCapNhat = hienTai;
                            daDieuChinh = true;
                        }
                    }

                    if (daDieuChinh)
                    {
                        gioHang.NgayCapNhat = hienTai;
                        await _context.SaveChangesAsync(cancellationToken);
                    }

                    return await TaoResponseAsync(gioHang, cancellationToken);
                },
                cancellationToken);
        }

        public Task<GioHangResponseDto> ThemVaoGioHangAsync(
            Guid nguoiDungId,
            ThemVaoGioHangRequestDto request,
            CancellationToken cancellationToken)
        {
            if (request.SoLuong <= 0)
            {
                throw new GioHangServiceException("Số lượng phải lớn hơn 0.");
            }

            return DbLockHelper.ThucThiTrongTransactionAsync(
                _context,
                async () =>
                {
                    var gioHang = await LayHoacTaoGioHangDaKhoaAsync(
                        nguoiDungId, cancellationToken);

                    var bienThe = await DbLockHelper.KhoaBienTheAsync(
                        _context, request.BienTheSanPhamId, cancellationToken);

                    if (bienThe == null)
                    {
                        throw new GioHangServiceException("Không tìm thấy biến thể sản phẩm.", 404);
                    }

                    await KiemTraBienTheCoTheMuaAsync(bienThe, cancellationToken);

                    var dongGioHang = await _context.GioHangChiTiets
                        .FirstOrDefaultAsync(
                            x => x.GioHangId == gioHang.Id && x.BienTheSanPhamId == bienThe.Id,
                            cancellationToken);

                    int soLuongCu = dongGioHang?.SoLuong ?? 0;
                    long soLuongMoiLong = (long)soLuongCu + request.SoLuong;

                    if (soLuongMoiLong > int.MaxValue)
                    {
                        throw new GioHangServiceException(
                            "Số lượng sản phẩm vượt quá giới hạn.", 409);
                    }

                    int soLuongMoi = (int)soLuongMoiLong;

                    if (soLuongMoi > bienThe.SoLuongTon)
                    {
                        throw new GioHangServiceException(
                            "Sản phẩm này trong giỏ hàng đã đạt số lượng đặt mua tối đa.", 409);
                    }

                    DateTimeOffset hienTai = DateTimeOffset.UtcNow;

                    if (dongGioHang == null)
                    {
                        _context.GioHangChiTiets.Add(new GioHangChiTiet
                        {
                            Id = Guid.NewGuid(),
                            GioHangId = gioHang.Id,
                            BienTheSanPhamId = bienThe.Id,
                            SoLuong = request.SoLuong,
                            NgayTao = hienTai,
                            NgayCapNhat = hienTai
                        });
                    }
                    else
                    {
                        dongGioHang.SoLuong = soLuongMoi;
                        dongGioHang.NgayCapNhat = hienTai;
                    }

                    gioHang.NgayCapNhat = hienTai;
                    await _context.SaveChangesAsync(cancellationToken);

                    return await TaoResponseAsync(gioHang, cancellationToken);
                },
                cancellationToken);
        }

        public Task<GioHangResponseDto> CapNhatSoLuongAsync(
            Guid nguoiDungId,
            Guid chiTietId,
            CapNhatGioHangRequestDto request,
            CancellationToken cancellationToken)
        {
            if (request.SoLuong <= 0)
            {
                throw new GioHangServiceException("Số lượng phải lớn hơn 0.");
            }

            return DbLockHelper.ThucThiTrongTransactionAsync(
                _context,
                async () =>
                {
                    var gioHang = await LayHoacTaoGioHangDaKhoaAsync(
                        nguoiDungId, cancellationToken);

                    var dongGioHang = await LayDongGioHangCuaUserAsync(
                        gioHang.Id, chiTietId, cancellationToken);

                    var bienThe = await DbLockHelper.KhoaBienTheAsync(
                        _context, dongGioHang.BienTheSanPhamId, cancellationToken);

                    if (bienThe == null)
                    {
                        throw new GioHangServiceException(
                            "Biến thể sản phẩm không còn tồn tại.", 404);
                    }

                    await KiemTraBienTheCoTheMuaAsync(bienThe, cancellationToken);

                    if (request.SoLuong > bienThe.SoLuongTon)
                    {
                        throw new GioHangServiceException(
                            "Đã đạt số lượng đặt mua tối đa cho sản phẩm này.", 409);
                    }

                    DateTimeOffset hienTai = DateTimeOffset.UtcNow;
                    dongGioHang.SoLuong = request.SoLuong;
                    dongGioHang.NgayCapNhat = hienTai;
                    gioHang.NgayCapNhat = hienTai;

                    await _context.SaveChangesAsync(cancellationToken);
                    return await TaoResponseAsync(gioHang, cancellationToken);
                },
                cancellationToken);
        }

        public Task<GioHangResponseDto> XoaSanPhamAsync(
            Guid nguoiDungId,
            Guid chiTietId,
            CancellationToken cancellationToken)
        {
            return DbLockHelper.ThucThiTrongTransactionAsync(
                _context,
                async () =>
                {
                    var gioHang = await LayHoacTaoGioHangDaKhoaAsync(
                        nguoiDungId, cancellationToken);

                    var dongGioHang = await LayDongGioHangCuaUserAsync(
                        gioHang.Id, chiTietId, cancellationToken);

                    _context.GioHangChiTiets.Remove(dongGioHang);
                    gioHang.NgayCapNhat = DateTimeOffset.UtcNow;
                    await _context.SaveChangesAsync(cancellationToken);

                    return await TaoResponseAsync(gioHang, cancellationToken);
                },
                cancellationToken);
        }

        public Task<GioHangResponseDto> XoaTatCaAsync(
            Guid nguoiDungId,
            CancellationToken cancellationToken)
        {
            return DbLockHelper.ThucThiTrongTransactionAsync(
                _context,
                async () =>
                {
                    var gioHang = await LayHoacTaoGioHangDaKhoaAsync(
                        nguoiDungId, cancellationToken);

                    var danhSach = await _context.GioHangChiTiets
                        .Where(x => x.GioHangId == gioHang.Id)
                        .ToListAsync(cancellationToken);

                    if (danhSach.Count > 0)
                    {
                        _context.GioHangChiTiets.RemoveRange(danhSach);
                        gioHang.NgayCapNhat = DateTimeOffset.UtcNow;
                        await _context.SaveChangesAsync(cancellationToken);
                    }

                    return await TaoResponseAsync(gioHang, cancellationToken);
                },
                cancellationToken);
        }

        private async Task<GioHangChiTiet> LayDongGioHangCuaUserAsync(
            Guid gioHangId,
            Guid chiTietId,
            CancellationToken cancellationToken)
        {
            var dongGioHang = await _context.GioHangChiTiets
                .FirstOrDefaultAsync(
                    x => x.Id == chiTietId && x.GioHangId == gioHangId,
                    cancellationToken);

            if (dongGioHang == null)
            {
                throw new GioHangServiceException(
                    "Không tìm thấy sản phẩm trong giỏ hàng.", 404);
            }

            return dongGioHang;
        }

        private async Task<GioHang> LayHoacTaoGioHangDaKhoaAsync(
            Guid nguoiDungId,
            CancellationToken cancellationToken)
        {
            await DbLockHelper.KhoaNguoiDungHoatDongAsync(
                _context,
                nguoiDungId,
                () => new GioHangServiceException(
                    "Tài khoản không tồn tại hoặc đã bị khóa.", 401),
                cancellationToken);

            var danhSachGioHang = await _context.GioHangs
                .FromSqlInterpolated(
                    $@"SELECT *
                       FROM public.gio_hang
                       WHERE nguoi_dung_id = {nguoiDungId}
                       FOR UPDATE")
                .ToListAsync(cancellationToken);

            var gioHang = danhSachGioHang.FirstOrDefault();

            if (gioHang == null)
            {
                DateTimeOffset hienTai = DateTimeOffset.UtcNow;
                gioHang = new GioHang
                {
                    Id = Guid.NewGuid(),
                    NguoiDungId = nguoiDungId,
                    NgayTao = hienTai,
                    NgayCapNhat = hienTai
                };

                _context.GioHangs.Add(gioHang);
                await _context.SaveChangesAsync(cancellationToken);
            }

            return gioHang;
        }

        private async Task KiemTraBienTheCoTheMuaAsync(
            BienTheSanPham bienThe,
            CancellationToken cancellationToken)
        {
            if (!bienThe.DangBan)
            {
                throw new GioHangServiceException(
                    "Biến thể sản phẩm hiện không còn kinh doanh.", 409);
            }

            bool sanPhamDangBan = await _context.SanPhams
                .AsNoTracking()
                .AnyAsync(
                    x => x.Id == bienThe.SanPhamId && x.TrangThai == "dang_ban",
                    cancellationToken);

            if (!sanPhamDangBan)
            {
                throw new GioHangServiceException(
                    "Sản phẩm hiện không còn kinh doanh.", 409);
            }

            if (bienThe.SoLuongTon <= 0)
            {
                throw new GioHangServiceException(
                    "Sản phẩm này hiện tạm hết hàng.", 409);
            }
        }

        private async Task<GioHangResponseDto> TaoResponseAsync(
            GioHang gioHang,
            CancellationToken cancellationToken)
        {
            var danhSach = await _context.GioHangChiTiets
                .AsNoTracking()
                .Where(x => x.GioHangId == gioHang.Id)
                .OrderBy(x => x.NgayTao)
                .Select(x => new GioHangChiTietResponseDto
                {
                    Id = x.Id,
                    BienTheSanPhamId = x.BienTheSanPhamId,
                    SanPhamId = x.BienTheSanPham.SanPhamId,
                    TenSanPham = x.BienTheSanPham.SanPham.Ten,
                    Slug = x.BienTheSanPham.SanPham.Slug,
                    Sku = x.BienTheSanPham.Sku,
                    KichCoId = x.BienTheSanPham.KichCoId,
                    TenKichCo = x.BienTheSanPham.KichCo != null
                        ? x.BienTheSanPham.KichCo.TenHienThi
                        : null,
                    MauSacId = x.BienTheSanPham.MauSacId,
                    TenMauSac = x.BienTheSanPham.MauSac != null
                        ? x.BienTheSanPham.MauSac.Ten
                        : null,
                    MaHex = x.BienTheSanPham.MauSac != null
                        ? x.BienTheSanPham.MauSac.MaHex
                        : null,
                    // Giu bieu thuc ToLower().EndsWith(".glb") de EF Core dich sang SQL.
                    DuongDanAnh = x.BienTheSanPham.SanPham.AnhSanPhams
                        .Where(a => !a.DuongDanLuuTru.ToLower().EndsWith(".glb"))
                        .OrderByDescending(a => a.LaAnhChinh)
                        .ThenBy(a => a.ThuTuHienThi)
                        .Select(a => a.DuongDanLuuTru)
                        .FirstOrDefault(),
                    GiaBan = x.BienTheSanPham.GiaBan,
                    GiaNiemYet = x.BienTheSanPham.GiaNiemYet,
                    SoLuong = x.SoLuong,
                    SoLuongTon = x.BienTheSanPham.SoLuongTon,
                    ThanhTien = x.BienTheSanPham.GiaBan * x.SoLuong,
                    ConTheMua =
                        x.BienTheSanPham.DangBan &&
                        x.BienTheSanPham.SanPham.TrangThai == "dang_ban" &&
                        x.BienTheSanPham.SoLuongTon >= x.SoLuong,
                    NgayCapNhat = x.NgayCapNhat
                })
                .ToListAsync(cancellationToken);

            foreach (var item in danhSach)
            {
                if (!string.IsNullOrWhiteSpace(item.DuongDanAnh))
                {
                    item.DuongDanAnh = _storage.TaoUrlCongKhai(item.DuongDanAnh);
                }
            }

            return new GioHangResponseDto
            {
                Id = gioHang.Id,
                Items = danhSach,
                TongSoLuong = danhSach.Sum(x => x.SoLuong),
                TongTien = danhSach.Sum(x => x.ThanhTien),
                NgayCapNhat = gioHang.NgayCapNhat
            };
        }
    }
}
