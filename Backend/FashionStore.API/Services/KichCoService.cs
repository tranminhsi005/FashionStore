using System.Linq.Expressions;
using FashionStore.API.Data;
using FashionStore.API.DTOs.Catalog;
using FashionStore.API.Helpers;
using FashionStore.API.Interfaces;
using FashionStore.API.Models.Entities;
using Microsoft.EntityFrameworkCore;

namespace FashionStore.API.Services
{
    public class KichCoService : IKichCoService
    {
        private static readonly Expression<Func<KichCo, KichCoResponseDto>> MapDtoExpr =
            x => new KichCoResponseDto
            {
                Id = x.Id,
                Ma = x.Ma,
                TenHienThi = x.TenHienThi,
                ThuTuHienThi = x.ThuTuHienThi,
                DangHoatDong = x.DangHoatDong
            };

        private static readonly Func<KichCo, KichCoResponseDto> MapDto =
            MapDtoExpr.Compile();

        private readonly AppDbContext _context;

        public KichCoService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<KichCoResponseDto>> LayDanhSachAsync(
            bool baoGomNgungHoatDong,
            CancellationToken cancellationToken)
        {
            var query = _context.KichCos.AsNoTracking();

            if (!baoGomNgungHoatDong)
            {
                query = query.Where(x => x.DangHoatDong);
            }

            return await query
                .OrderBy(x => x.ThuTuHienThi)
                .ThenBy(x => x.Ma)
                .Select(MapDtoExpr)
                .ToListAsync(cancellationToken);
        }

        public async Task<KichCoResponseDto> TaoAsync(
            KichCoRequestDto dto,
            CancellationToken cancellationToken)
        {
            string ma = dto.Ma.Trim().ToUpperInvariant();
            string ten = dto.TenHienThi.Trim();

            bool daTonTai = await _context.KichCos
                .AnyAsync(x => x.Ma == ma, cancellationToken);

            if (daTonTai)
            {
                throw new CatalogServiceException(409, "Mã kích cỡ đã tồn tại.");
            }

            var kichCo = new KichCo
            {
                Id = Guid.NewGuid(),
                Ma = ma,
                TenHienThi = ten,
                ThuTuHienThi = dto.ThuTuHienThi,
                DangHoatDong = true
            };

            _context.KichCos.Add(kichCo);

            await DbLockHelper.LuuHoacNemLoiTrungAsync(
                _context,
                () => new CatalogServiceException(409, "Mã kích cỡ đã tồn tại."),
                cancellationToken);

            return MapDto(kichCo);
        }

        public async Task<KichCoResponseDto?> CapNhatAsync(
            Guid id,
            KichCoRequestDto dto,
            CancellationToken cancellationToken)
        {
            var kichCo = await _context.KichCos
                .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

            if (kichCo == null)
            {
                return null;
            }

            string ma = dto.Ma.Trim().ToUpperInvariant();
            string ten = dto.TenHienThi.Trim();

            bool maDaTonTai = await _context.KichCos
                .AnyAsync(x => x.Id != id && x.Ma == ma, cancellationToken);

            if (maDaTonTai)
            {
                throw new CatalogServiceException(409, "Mã kích cỡ đã được sử dụng.");
            }

            kichCo.Ma = ma;
            kichCo.TenHienThi = ten;
            kichCo.ThuTuHienThi = dto.ThuTuHienThi;

            await DbLockHelper.LuuHoacNemLoiTrungAsync(
                _context,
                () => new CatalogServiceException(409, "Mã kích cỡ đã được sử dụng."),
                cancellationToken);

            return MapDto(kichCo);
        }

        public async Task<bool> NgungHoatDongAsync(
            Guid id,
            CancellationToken cancellationToken)
        {
            var kichCo = await _context.KichCos
                .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

            if (kichCo == null)
            {
                return false;
            }

            kichCo.DangHoatDong = false;
            await _context.SaveChangesAsync(cancellationToken);

            return true;
        }
    }
}
