using System.Linq.Expressions;
using FashionStore.API.Data;
using FashionStore.API.DTOs.Common;
using FashionStore.API.DTOs.Inventory;
using FashionStore.API.Helpers;
using FashionStore.API.Interfaces;
using FashionStore.API.Models.Entities;
using Microsoft.EntityFrameworkCore;

namespace FashionStore.API.Services
{
    public class TonKhoService : ITonKhoService
    {
        private const int KichThuocTrangToiDa = 100;

        private static readonly Expression<Func<BienTheSanPham, TonKhoAdminResponseDto>> MapTonKhoDtoExpr =
            x => new TonKhoAdminResponseDto
            {
                BienTheSanPhamId = x.Id,
                SanPhamId = x.SanPhamId,
                TenSanPham = x.SanPham.Ten,
                Slug = x.SanPham.Slug,
                Sku = x.Sku,
                KichCoId = x.KichCoId,
                TenKichCo = x.KichCo != null ? x.KichCo.TenHienThi : null,
                MauSacId = x.MauSacId,
                TenMauSac = x.MauSac != null ? x.MauSac.Ten : null,
                MaHex = x.MauSac != null ? x.MauSac.MaHex : null,
                SoLuongTon = x.SoLuongTon,
                DangBan = x.DangBan,
                NgayCapNhat = x.NgayCapNhat
            };

        private readonly AppDbContext _context;

        public TonKhoService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<PhanTrangResponseDto<TonKhoAdminResponseDto>> LayDanhSachAsync(
            string? tuKhoa,
            bool? conHang,
            int trang,
            int kichThuocTrang,
            CancellationToken cancellationToken)
        {
            PaginationHelper.KiemTraThamSo(
                trang, kichThuocTrang, KichThuocTrangToiDa, msg => new TonKhoServiceException(msg));

            var query = _context.BienTheSanPhams.AsNoTracking();

            if (!string.IsNullOrWhiteSpace(tuKhoa))
            {
                string tuKhoaTimKiem = tuKhoa.Trim().ToLower();
                query = query.Where(x =>
                    x.Sku.ToLower().Contains(tuKhoaTimKiem) ||
                    x.SanPham.Ten.ToLower().Contains(tuKhoaTimKiem));
            }

            if (conHang == true)
            {
                query = query.Where(x => x.SoLuongTon > 0);
            }
            else if (conHang == false)
            {
                query = query.Where(x => x.SoLuongTon == 0);
            }

            int tongSoBanGhi = await query.CountAsync(cancellationToken);
            int viTriBoQua = PaginationHelper.TinhViTriBoQua(
                trang, kichThuocTrang, msg => new TonKhoServiceException(msg));

            var danhSach = await query
                // Hang het hien thi truoc de admin uu tien xu ly.
                .OrderBy(x => x.SoLuongTon)
                .ThenBy(x => x.SanPham.Ten)
                .ThenBy(x => x.Sku)
                .Skip(viTriBoQua)
                .Take(kichThuocTrang)
                .Select(MapTonKhoDtoExpr)
                .ToListAsync(cancellationToken);

            return PaginationHelper.TaoKetQua(danhSach, trang, kichThuocTrang, tongSoBanGhi);
        }

        public Task<TonKhoAdminResponseDto?> LayChiTietAsync(
            Guid bienTheId,
            CancellationToken cancellationToken)
        {
            return _context.BienTheSanPhams
                .AsNoTracking()
                .Where(x => x.Id == bienTheId)
                .Select(MapTonKhoDtoExpr)
                .FirstOrDefaultAsync(cancellationToken);
        }

        public async Task<PhanTrangResponseDto<LichSuTonKhoAdminResponseDto>> LayLichSuAsync(
            Guid bienTheId,
            int trang,
            int kichThuocTrang,
            CancellationToken cancellationToken)
        {
            PaginationHelper.KiemTraThamSo(
                trang, kichThuocTrang, KichThuocTrangToiDa, msg => new TonKhoServiceException(msg));

            bool bienTheTonTai = await _context.BienTheSanPhams
                .AnyAsync(x => x.Id == bienTheId, cancellationToken);

            if (!bienTheTonTai)
            {
                throw new TonKhoServiceException("Không tìm thấy biến thể sản phẩm.", 404);
            }

            var query = _context.LichSuTonKhos
                .AsNoTracking()
                .Where(x => x.BienTheSanPhamId == bienTheId);

            int tongSoBanGhi = await query.CountAsync(cancellationToken);
            int viTriBoQua = PaginationHelper.TinhViTriBoQua(
                trang, kichThuocTrang, msg => new TonKhoServiceException(msg));

            var danhSach = await query
                .OrderByDescending(x => x.NgayTao)
                .ThenByDescending(x => x.Id)
                .Skip(viTriBoQua)
                .Take(kichThuocTrang)
                .Select(x => new LichSuTonKhoAdminResponseDto
                {
                    Id = x.Id,
                    BienTheSanPhamId = x.BienTheSanPhamId,
                    DonHangId = x.DonHangId,
                    TenSanPham = x.BienTheSanPham.SanPham.Ten,
                    Sku = x.BienTheSanPham.Sku,
                    SoLuongThayDoi = x.SoLuongThayDoi,
                    LoaiGiaoDich = x.LoaiGiaoDich,
                    GhiChu = x.GhiChu,
                    NguoiThucHienId = x.NguoiThucHienId,
                    TenNguoiThucHien = x.NguoiThucHien != null ? x.NguoiThucHien.HoTen : null,
                    NgayTao = x.NgayTao
                })
                .ToListAsync(cancellationToken);

            return PaginationHelper.TaoKetQua(danhSach, trang, kichThuocTrang, tongSoBanGhi);
        }

        public Task<GiaoDichTonKhoResponseDto> NhapKhoAsync(
            Guid bienTheId,
            TaoGiaoDichKhoRequestDto request,
            Guid nguoiThucHienId,
            CancellationToken cancellationToken)
        {
            if (request.SoLuong <= 0)
            {
                throw new TonKhoServiceException("Số lượng nhập phải lớn hơn 0.");
            }

            string ghiChu = string.IsNullOrWhiteSpace(request.GhiChu)
                ? "Nhập kho thủ công."
                : request.GhiChu.Trim();

            return ThucHienGiaoDichAsync(
                bienTheId, request.SoLuong, "nhap_hang", ghiChu, nguoiThucHienId, cancellationToken);
        }

        public Task<GiaoDichTonKhoResponseDto> XuatKhoAsync(
            Guid bienTheId,
            TaoGiaoDichKhoRequestDto request,
            Guid nguoiThucHienId,
            CancellationToken cancellationToken)
        {
            if (request.SoLuong <= 0)
            {
                throw new TonKhoServiceException("Số lượng xuất phải lớn hơn 0.");
            }

            string ghiChu = string.IsNullOrWhiteSpace(request.GhiChu)
                ? "Xuất kho thủ công."
                : request.GhiChu.Trim();

            return ThucHienGiaoDichAsync(
                bienTheId, -request.SoLuong, "xuat_hang", ghiChu, nguoiThucHienId, cancellationToken);
        }

        public Task<GiaoDichTonKhoResponseDto> DieuChinhAsync(
            Guid bienTheId,
            DieuChinhTonKhoRequestDto request,
            Guid nguoiThucHienId,
            CancellationToken cancellationToken)
        {
            if (request.SoLuongMoi < 0)
            {
                throw new TonKhoServiceException("Số lượng tồn mới không được âm.");
            }

            if (string.IsNullOrWhiteSpace(request.GhiChu))
            {
                throw new TonKhoServiceException("Vui lòng nhập lý do điều chỉnh.");
            }

            return ThucHienGiaoDichAsync(
                bienTheId,
                null,
                "dieu_chinh",
                request.GhiChu.Trim(),
                nguoiThucHienId,
                cancellationToken,
                request.SoLuongMoi);
        }

        private Task<GiaoDichTonKhoResponseDto> ThucHienGiaoDichAsync(
            Guid bienTheId,
            int? soLuongThayDoi,
            string loaiGiaoDich,
            string ghiChu,
            Guid nguoiThucHienId,
            CancellationToken cancellationToken,
            int? soLuongMoi = null)
        {
            return DbLockHelper.ThucThiTrongTransactionAsync(
                _context,
                async () =>
                {
                    var bienThe = await DbLockHelper.KhoaBienTheAsync(
                        _context, bienTheId, cancellationToken);

                    if (bienThe == null)
                    {
                        throw new TonKhoServiceException("Không tìm thấy biến thể sản phẩm.", 404);
                    }

                    int soLuongTruoc = bienThe.SoLuongTon;

                    if (soLuongMoi.HasValue)
                    {
                        soLuongThayDoi = soLuongMoi.Value - soLuongTruoc;
                    }

                    if (!soLuongThayDoi.HasValue || soLuongThayDoi.Value == 0)
                    {
                        throw new TonKhoServiceException(
                            "Số lượng tồn hiện tại đã bằng số lượng yêu cầu. Không có thay đổi để ghi nhận.");
                    }

                    long soLuongSauLong = (long)soLuongTruoc + soLuongThayDoi.Value;

                    if (soLuongSauLong < 0)
                    {
                        throw new TonKhoServiceException(
                            $"Không đủ hàng trong kho. Hiện chỉ còn {soLuongTruoc} sản phẩm.",
                            409);
                    }

                    if (soLuongSauLong > int.MaxValue)
                    {
                        throw new TonKhoServiceException(
                            "Số lượng tồn vượt quá giới hạn cho phép.",
                            409);
                    }

                    int soLuongSau = (int)soLuongSauLong;
                    DateTimeOffset hienTai = DateTimeOffset.UtcNow;

                    bienThe.SoLuongTon = soLuongSau;
                    bienThe.NgayCapNhat = hienTai;

                    _context.LichSuTonKhos.Add(new LichSuTonKho
                    {
                        Id = Guid.NewGuid(),
                        BienTheSanPhamId = bienThe.Id,
                        DonHangId = null,
                        NguoiThucHienId = nguoiThucHienId,
                        SoLuongThayDoi = soLuongThayDoi.Value,
                        LoaiGiaoDich = loaiGiaoDich,
                        GhiChu = ghiChu,
                        NgayTao = hienTai
                    });

                    await _context.SaveChangesAsync(cancellationToken);

                    return new GiaoDichTonKhoResponseDto
                    {
                        BienTheSanPhamId = bienThe.Id,
                        Sku = bienThe.Sku,
                        SoLuongTruoc = soLuongTruoc,
                        SoLuongThayDoi = soLuongThayDoi.Value,
                        SoLuongSau = soLuongSau,
                        LoaiGiaoDich = loaiGiaoDich,
                        GhiChu = ghiChu,
                        NgayTao = hienTai
                    };
                },
                cancellationToken);
        }
    }
}
