using FashionStore.API.Data;
using FashionStore.API.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace FashionStore.API.Helpers
{
    public static class DbLockHelper
    {
        public static async Task<T> ThucThiTrongTransactionAsync<T>(
            AppDbContext context,
            Func<Task<T>> action,
            CancellationToken cancellationToken)
        {
            await using var transaction =
                await context.Database.BeginTransactionAsync(cancellationToken);

            try
            {
                T ketQua = await action();
                await transaction.CommitAsync(cancellationToken);
                return ketQua;
            }
            catch
            {
                // Dung CancellationToken.None de rollback van hoan tat ngay ca khi request bi huy giua chung.
                await transaction.RollbackAsync(CancellationToken.None);
                throw;
            }
        }

        public static async Task<NguoiDung> KhoaNguoiDungHoatDongAsync(
            AppDbContext context,
            Guid nguoiDungId,
            Func<Exception> taoLoiKhongHopLe,
            CancellationToken cancellationToken)
        {
            // FOR UPDATE giu khoa dong nguoi dung cho toi khi transaction ket thuc de xu ly tuan tu.
            var danhSach = await context.NguoiDungs
                .FromSqlInterpolated(
                    $@"SELECT *
                       FROM public.nguoi_dung
                       WHERE id = {nguoiDungId}
                       FOR UPDATE")
                .AsNoTracking()
                .ToListAsync(cancellationToken);

            if (danhSach.Count == 0 || !danhSach[0].DangHoatDong)
            {
                throw taoLoiKhongHopLe();
            }

            return danhSach[0];
        }

        // Khong dung AsNoTracking vi caller cap nhat truc tiep SoLuongTon tren entity da khoa.
        public static async Task<BienTheSanPham?> KhoaBienTheAsync(
            AppDbContext context,
            Guid bienTheId,
            CancellationToken cancellationToken)
        {
            var danhSach = await context.BienTheSanPhams
                .FromSqlInterpolated(
                    $@"SELECT *
                       FROM public.bien_the_san_pham
                       WHERE id = {bienTheId}
                       FOR UPDATE")
                .ToListAsync(cancellationToken);

            return danhSach.FirstOrDefault();
        }

        // Khong dung AsNoTracking vi caller cap nhat truc tiep TrangThai/TrangThaiThanhToan tren entity da khoa.
        public static async Task<DonHang> KhoaDonHangAsync(
            AppDbContext context,
            Guid donHangId,
            Func<Exception> taoLoiKhongTimThay,
            CancellationToken cancellationToken)
        {
            var danhSach = await context.DonHangs
                .FromSqlInterpolated(
                    $"SELECT * FROM public.don_hang WHERE id = {donHangId} FOR UPDATE")
                .ToListAsync(cancellationToken);

            return danhSach.FirstOrDefault() ?? throw taoLoiKhongTimThay();
        }

        public static async Task LuuHoacNemLoiTrungAsync(
            AppDbContext context,
            Func<Exception> taoLoiTrung,
            CancellationToken cancellationToken)
        {
            try
            {
                await context.SaveChangesAsync(cancellationToken);
            }
            catch (DbUpdateException ex)
                when (ex.InnerException is PostgresException pg &&
                      pg.SqlState == PostgresErrorCodes.UniqueViolation)
            {
                throw taoLoiTrung();
            }
        }
    }
}
