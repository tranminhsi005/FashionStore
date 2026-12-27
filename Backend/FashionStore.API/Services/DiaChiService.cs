using System.Linq.Expressions;
using FashionStore.API.Data;
using FashionStore.API.DTOs.Addresses;
using FashionStore.API.Helpers;
using FashionStore.API.Interfaces;
using FashionStore.API.Models.Entities;
using Microsoft.EntityFrameworkCore;

namespace FashionStore.API.Services
{
    public class DiaChiService : IDiaChiService
    {
        private static readonly Expression<Func<DiaChiGiaoHang, DiaChiGiaoHangResponseDto>> MapDtoExpr =
            x => new DiaChiGiaoHangResponseDto
            {
                Id = x.Id,
                TenNguoiNhan = x.TenNguoiNhan,
                SoDienThoai = x.SoDienThoai,
                TinhThanh = x.TinhThanh,
                QuanHuyen = x.QuanHuyen,
                PhuongXa = x.PhuongXa,
                DiaChiChiTiet = x.DiaChiChiTiet,
                LaMacDinh = x.LaMacDinh,
                NgayTao = x.NgayTao,
                NgayCapNhat = x.NgayCapNhat
            };

        private static readonly Func<DiaChiGiaoHang, DiaChiGiaoHangResponseDto> MapDto =
            MapDtoExpr.Compile();

        private readonly AppDbContext _context;

        public DiaChiService(AppDbContext context)
        {
            _context = context;
        }

        public Task<List<DiaChiGiaoHangResponseDto>> LayDanhSachAsync(
            Guid nguoiDungId,
            CancellationToken cancellationToken)
        {
            return _context.DiaChiGiaoHangs
                .AsNoTracking()
                .Where(x => x.NguoiDungId == nguoiDungId)
                .OrderByDescending(x => x.LaMacDinh)
                .ThenByDescending(x => x.NgayCapNhat)
                .Select(MapDtoExpr)
                .ToListAsync(cancellationToken);
        }

        public Task<DiaChiGiaoHangResponseDto> TaoAsync(
            Guid nguoiDungId,
            DiaChiGiaoHangRequestDto request,
            CancellationToken cancellationToken)
        {
            KiemTraDuLieu(request);

            return DbLockHelper.ThucThiTrongTransactionAsync(
                _context,
                async () =>
                {
                    await KhoaNguoiDungAsync(nguoiDungId, cancellationToken);

                    var danhSachCu = await _context.DiaChiGiaoHangs
                        .Where(x => x.NguoiDungId == nguoiDungId)
                        .ToListAsync(cancellationToken);

                    bool laMacDinh = request.LaMacDinh || danhSachCu.Count == 0;

                    if (laMacDinh)
                    {
                        foreach (var diaChiCu in danhSachCu)
                        {
                            diaChiCu.LaMacDinh = false;
                        }

                        // Luu truoc de giai phong partial unique index mac dinh.
                        await _context.SaveChangesAsync(cancellationToken);
                    }

                    DateTimeOffset hienTai = DateTimeOffset.UtcNow;
                    var diaChi = new DiaChiGiaoHang
                    {
                        Id = Guid.NewGuid(),
                        NguoiDungId = nguoiDungId,
                        LaMacDinh = laMacDinh,
                        NgayTao = hienTai,
                        NgayCapNhat = hienTai
                    };
                    GanThongTinDiaChi(diaChi, request);

                    _context.DiaChiGiaoHangs.Add(diaChi);
                    await _context.SaveChangesAsync(cancellationToken);

                    return MapDto(diaChi);
                },
                cancellationToken);
        }

        public Task<DiaChiGiaoHangResponseDto?> CapNhatAsync(
            Guid nguoiDungId,
            Guid diaChiId,
            DiaChiGiaoHangRequestDto request,
            CancellationToken cancellationToken)
        {
            KiemTraDuLieu(request);

            return DbLockHelper.ThucThiTrongTransactionAsync(
                _context,
                async () =>
                {
                    await KhoaNguoiDungAsync(nguoiDungId, cancellationToken);

                    var diaChi = await _context.DiaChiGiaoHangs
                        .FirstOrDefaultAsync(
                            x => x.Id == diaChiId && x.NguoiDungId == nguoiDungId,
                            cancellationToken);

                    if (diaChi == null)
                    {
                        return null;
                    }

                    if (request.LaMacDinh)
                    {
                        var danhSachCu = await _context.DiaChiGiaoHangs
                            .Where(x => x.NguoiDungId == nguoiDungId && x.Id != diaChiId)
                            .ToListAsync(cancellationToken);

                        foreach (var item in danhSachCu)
                        {
                            item.LaMacDinh = false;
                        }

                        await _context.SaveChangesAsync(cancellationToken);
                    }

                    GanThongTinDiaChi(diaChi, request);
                    diaChi.LaMacDinh = request.LaMacDinh;
                    diaChi.NgayCapNhat = DateTimeOffset.UtcNow;
                    await _context.SaveChangesAsync(cancellationToken);

                    return MapDto(diaChi);
                },
                cancellationToken);
        }

        public Task<bool> DatMacDinhAsync(
            Guid nguoiDungId,
            Guid diaChiId,
            CancellationToken cancellationToken)
        {
            return DbLockHelper.ThucThiTrongTransactionAsync(
                _context,
                async () =>
                {
                    await KhoaNguoiDungAsync(nguoiDungId, cancellationToken);

                    var danhSach = await _context.DiaChiGiaoHangs
                        .Where(x => x.NguoiDungId == nguoiDungId)
                        .ToListAsync(cancellationToken);

                    var diaChi = danhSach.FirstOrDefault(x => x.Id == diaChiId);

                    if (diaChi == null)
                    {
                        return false;
                    }

                    DateTimeOffset hienTai = DateTimeOffset.UtcNow;

                    foreach (var item in danhSach)
                    {
                        if (item.Id != diaChiId)
                        {
                            item.LaMacDinh = false;
                            item.NgayCapNhat = hienTai;
                        }
                    }

                    await _context.SaveChangesAsync(cancellationToken);

                    diaChi.LaMacDinh = true;
                    diaChi.NgayCapNhat = hienTai;
                    await _context.SaveChangesAsync(cancellationToken);

                    return true;
                },
                cancellationToken);
        }

        public Task<bool> XoaAsync(
            Guid nguoiDungId,
            Guid diaChiId,
            CancellationToken cancellationToken)
        {
            return DbLockHelper.ThucThiTrongTransactionAsync(
                _context,
                async () =>
                {
                    await KhoaNguoiDungAsync(nguoiDungId, cancellationToken);

                    var danhSach = await _context.DiaChiGiaoHangs
                        .Where(x => x.NguoiDungId == nguoiDungId)
                        .ToListAsync(cancellationToken);

                    var diaChi = danhSach.FirstOrDefault(x => x.Id == diaChiId);

                    if (diaChi == null)
                    {
                        return false;
                    }

                    bool laMacDinh = diaChi.LaMacDinh;
                    _context.DiaChiGiaoHangs.Remove(diaChi);
                    await _context.SaveChangesAsync(cancellationToken);

                    if (laMacDinh)
                    {
                        var diaChiThayThe = danhSach
                            .Where(x => x.Id != diaChiId)
                            .OrderByDescending(x => x.NgayCapNhat)
                            .ThenByDescending(x => x.NgayTao)
                            .FirstOrDefault();

                        if (diaChiThayThe != null)
                        {
                            diaChiThayThe.LaMacDinh = true;
                            diaChiThayThe.NgayCapNhat = DateTimeOffset.UtcNow;
                            await _context.SaveChangesAsync(cancellationToken);
                        }
                    }

                    return true;
                },
                cancellationToken);
        }

        private Task KhoaNguoiDungAsync(Guid nguoiDungId, CancellationToken cancellationToken)
        {
            return DbLockHelper.KhoaNguoiDungHoatDongAsync(
                _context,
                nguoiDungId,
                () => new DiaChiServiceException(
                    "Tài khoản không tồn tại hoặc đã bị khóa.", 401),
                cancellationToken);
        }

        private static void GanThongTinDiaChi(
            DiaChiGiaoHang entity,
            DiaChiGiaoHangRequestDto request)
        {
            entity.TenNguoiNhan = request.TenNguoiNhan.Trim();
            entity.SoDienThoai = request.SoDienThoai.Trim();
            entity.TinhThanh = request.TinhThanh.Trim();
            entity.QuanHuyen = request.QuanHuyen?.Trim();
            entity.PhuongXa = request.PhuongXa.Trim();
            entity.DiaChiChiTiet = request.DiaChiChiTiet.Trim();
        }

        private static void KiemTraDuLieu(DiaChiGiaoHangRequestDto request)
        {
            if (request == null)
            {
                throw new DiaChiServiceException("Dữ liệu địa chỉ không hợp lệ.");
            }

            BatBuocCoGiaTri(request.TenNguoiNhan, "Tên người nhận không được để trống.");
            BatBuocCoGiaTri(request.SoDienThoai, "Số điện thoại không được để trống.");
            BatBuocCoGiaTri(request.TinhThanh, "Tỉnh/thành không được để trống.");
            BatBuocCoGiaTri(request.PhuongXa, "Phường/xã không được để trống.");
            BatBuocCoGiaTri(request.DiaChiChiTiet, "Địa chỉ chi tiết không được để trống.");
        }

        private static void BatBuocCoGiaTri(string? giaTri, string thongBao)
        {
            if (string.IsNullOrWhiteSpace(giaTri))
            {
                throw new DiaChiServiceException(thongBao);
            }
        }
    }
}
