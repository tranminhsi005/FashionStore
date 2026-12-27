using System.Buffers.Binary;
using FashionStore.API.Data;
using FashionStore.API.DTOs.Images;
using FashionStore.API.Helpers;
using FashionStore.API.Interfaces;
using FashionStore.API.Models.Entities;
using Microsoft.EntityFrameworkCore;

namespace FashionStore.API.Services
{
    public class AnhSanPhamService : IAnhSanPhamService
    {
        private const long DungLuongToiDaAnh = 5 * 1024 * 1024;
        private const long DungLuongToiDa3D = 30 * 1024 * 1024;

        private static ReadOnlySpan<byte> JpegMagic => new byte[] { 0xFF, 0xD8, 0xFF };
        private static ReadOnlySpan<byte> PngMagic => new byte[] { 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A };
        private static ReadOnlySpan<byte> RiffMagic => "RIFF"u8;
        private static ReadOnlySpan<byte> WebpMagic => "WEBP"u8;
        private static ReadOnlySpan<byte> GlbMagic => "glTF"u8;

        private readonly AppDbContext _context;
        private readonly ISupabaseStorageService _storage;
        private readonly ILogger<AnhSanPhamService> _logger;

        public AnhSanPhamService(
            AppDbContext context,
            ISupabaseStorageService storage,
            ILogger<AnhSanPhamService> logger)
        {
            _context = context;
            _storage = storage;
            _logger = logger;
        }

        public async Task<List<AnhSanPhamAdminResponseDto>> LayDanhSachAsync(
            Guid sanPhamId,
            CancellationToken cancellationToken)
        {
            await DamBaoSanPhamTonTaiAsync(sanPhamId, cancellationToken);

            var danhSach = await _context.AnhSanPhams
                .Where(x => x.SanPhamId == sanPhamId)
                .OrderByDescending(x => x.LaAnhChinh)
                .ThenBy(x => x.ThuTuHienThi)
                .ThenBy(x => x.NgayTao)
                .ToListAsync(cancellationToken);

            return danhSach.Select(ChuyenDoiDto).ToList();
        }

        public async Task<AnhSanPhamAdminResponseDto> UploadAsync(
            Guid sanPhamId,
            TaoAnhSanPhamRequestDto request,
            CancellationToken cancellationToken)
        {
            await DamBaoSanPhamTonTaiAsync(sanPhamId, cancellationToken);

            if (request.File == null || request.File.Length == 0)
            {
                throw new AnhSanPhamServiceException(
                    "Vui lòng chọn ảnh hoặc mô hình 3D (.glb).");
            }

            if (request.File.Length > DungLuongToiDa3D)
            {
                throw new AnhSanPhamServiceException(
                    "Dung lượng file không được vượt quá 30 MB.");
            }

            byte[] noiDung;
            using (var memoryStream = new MemoryStream())
            {
                await request.File.CopyToAsync(memoryStream, cancellationToken);
                noiDung = memoryStream.ToArray();
            }

            // Kiem tra chu ky nhi phan thuc te, khong tin phan mo rong tu client.
            string? contentType = PhatHienLoaiMedia(noiDung);

            if (contentType == null)
            {
                throw new AnhSanPhamServiceException(
                    "File không hợp lệ. Chỉ chấp nhận ảnh JPEG, PNG, WebP hoặc mô hình 3D GLB (glTF 2.0).");
            }

            bool laMoHinh3D = contentType == "model/gltf-binary";

            if (!laMoHinh3D && noiDung.Length > DungLuongToiDaAnh)
            {
                throw new AnhSanPhamServiceException(
                    "Dung lượng ảnh không được vượt quá 5 MB.");
            }

            string duoiFile = contentType switch
            {
                "image/jpeg" => "jpg",
                "image/png" => "png",
                "image/webp" => "webp",
                "model/gltf-binary" => "glb",
                _ => throw new AnhSanPhamServiceException("Định dạng file không được hỗ trợ.")
            };

            string duongDan = $"san-pham/{sanPhamId}/{Guid.NewGuid():N}.{duoiFile}";

            await _storage.UploadAsync(duongDan, noiDung, contentType, cancellationToken);

            try
            {
                return await DbLockHelper.ThucThiTrongTransactionAsync(
                    _context,
                    async () =>
                    {
                        var danhSachCu = await _context.AnhSanPhams
                            .Where(x => x.SanPhamId == sanPhamId)
                            .ToListAsync(cancellationToken);

                        bool laAnhChinh = false;

                        if (!laMoHinh3D)
                        {
                            bool daCoAnhChinh = danhSachCu.Any(
                                x => x.LaAnhChinh && !MediaHelper.LaMoHinh3D(x.DuongDanLuuTru));

                            laAnhChinh = request.LaAnhChinh || !daCoAnhChinh;

                            if (laAnhChinh)
                            {
                                foreach (var anhCu in danhSachCu)
                                {
                                    anhCu.LaAnhChinh = false;
                                }
                            }
                        }

                        var anhMoi = new AnhSanPham
                        {
                            Id = Guid.NewGuid(),
                            SanPhamId = sanPhamId,
                            DuongDanLuuTru = duongDan,
                            MoTaAnh = request.MoTaAnh?.Trim(),
                            LaAnhChinh = laAnhChinh,
                            ThuTuHienThi = request.ThuTuHienThi,
                            NgayTao = DateTime.UtcNow
                        };

                        _context.AnhSanPhams.Add(anhMoi);
                        await _context.SaveChangesAsync(cancellationToken);

                        return ChuyenDoiDto(anhMoi);
                    },
                    cancellationToken);
            }
            catch
            {
                // Don file vua upload neu luu DB loi de tranh rac Storage.
                try
                {
                    await _storage.XoaAsync(duongDan, CancellationToken.None);
                }
                catch (Exception ex)
                {
                    _logger.LogError(
                        ex,
                        "Không thể dọn file Storage sau khi lưu ảnh thất bại: {Path}",
                        duongDan);
                }

                throw;
            }
        }

        public async Task XoaAsync(
            Guid anhId,
            CancellationToken cancellationToken)
        {
            var anh = await LayAnhHoacNemLoiAsync(anhId, cancellationToken);
            string duongDan = anh.DuongDanLuuTru;

            await DbLockHelper.ThucThiTrongTransactionAsync(
                _context,
                async () =>
                {
                    if (anh.LaAnhChinh)
                    {
                        // Giu bieu thuc ToLower().EndsWith(".glb") de EF Core dich sang SQL.
                        var anhThayThe = await _context.AnhSanPhams
                            .Where(x =>
                                x.SanPhamId == anh.SanPhamId &&
                                x.Id != anhId &&
                                !x.DuongDanLuuTru.ToLower().EndsWith(".glb"))
                            .OrderBy(x => x.ThuTuHienThi)
                            .ThenBy(x => x.NgayTao)
                            .FirstOrDefaultAsync(cancellationToken);

                        if (anhThayThe != null)
                        {
                            anhThayThe.LaAnhChinh = true;
                        }
                    }

                    _context.AnhSanPhams.Remove(anh);
                    await _context.SaveChangesAsync(cancellationToken);
                    return true;
                },
                cancellationToken);

            // Xoa Storage sau khi commit DB; neu loi chi log de tranh mat dong bo.
            try
            {
                await _storage.XoaAsync(duongDan, cancellationToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Không thể xóa file ảnh trên Supabase Storage: {Path}",
                    duongDan);
            }
        }

        public async Task DatAnhChinhAsync(
            Guid anhId,
            CancellationToken cancellationToken)
        {
            var anh = await LayAnhHoacNemLoiAsync(anhId, cancellationToken);

            if (MediaHelper.LaMoHinh3D(anh.DuongDanLuuTru))
            {
                throw new AnhSanPhamServiceException(
                    "Không thể đặt mô hình 3D làm ảnh đại diện chính.",
                    400);
            }

            var danhSach = await _context.AnhSanPhams
                .Where(x => x.SanPhamId == anh.SanPhamId)
                .ToListAsync(cancellationToken);

            foreach (var item in danhSach)
            {
                item.LaAnhChinh = item.Id == anhId;
            }

            await _context.SaveChangesAsync(cancellationToken);
        }

        private async Task DamBaoSanPhamTonTaiAsync(
            Guid sanPhamId,
            CancellationToken cancellationToken)
        {
            bool tonTai = await _context.SanPhams
                .AnyAsync(x => x.Id == sanPhamId, cancellationToken);

            if (!tonTai)
            {
                throw new AnhSanPhamServiceException("Không tìm thấy sản phẩm.", 404);
            }
        }

        private async Task<AnhSanPham> LayAnhHoacNemLoiAsync(
            Guid anhId,
            CancellationToken cancellationToken)
        {
            var anh = await _context.AnhSanPhams
                .FirstOrDefaultAsync(x => x.Id == anhId, cancellationToken);

            if (anh == null)
            {
                throw new AnhSanPhamServiceException("Không tìm thấy ảnh sản phẩm.", 404);
            }

            return anh;
        }

        private AnhSanPhamAdminResponseDto ChuyenDoiDto(AnhSanPham anh)
        {
            return new AnhSanPhamAdminResponseDto
            {
                Id = anh.Id,
                SanPhamId = anh.SanPhamId,
                DuongDanAnh = _storage.TaoUrlCongKhai(anh.DuongDanLuuTru),
                MoTaAnh = anh.MoTaAnh,
                LaAnhChinh = anh.LaAnhChinh,
                ThuTuHienThi = anh.ThuTuHienThi,
                LoaiMedia = MediaHelper.LayLoaiMedia(anh.DuongDanLuuTru),
                NgayTao = anh.NgayTao,
            };
        }

        private static string? PhatHienLoaiMedia(byte[] data)
        {
            ReadOnlySpan<byte> span = data;

            if (span.StartsWith(JpegMagic))
            {
                return "image/jpeg";
            }

            if (span.StartsWith(PngMagic))
            {
                return "image/png";
            }

            if (span.Length >= 12 &&
                span[..4].SequenceEqual(RiffMagic) &&
                span.Slice(8, 4).SequenceEqual(WebpMagic))
            {
                return "image/webp";
            }

            // GLB (glTF 2.0): magic 'glTF' + version 2 + tong do dai khop + chunk JSON dau tien.
            if (span.Length >= 20 &&
                span[..4].SequenceEqual(GlbMagic) &&
                BinaryPrimitives.ReadUInt32LittleEndian(span.Slice(4, 4)) == 2 &&
                BinaryPrimitives.ReadUInt32LittleEndian(span.Slice(8, 4)) == (uint)data.Length &&
                BinaryPrimitives.ReadUInt32LittleEndian(span.Slice(16, 4)) == 0x4E4F534A)
            {
                return "model/gltf-binary";
            }

            return null;
        }
    }
}
