using FashionStore.API.Configurations;
using FashionStore.API.Data;
using FashionStore.API.DTOs.AiAgent;
using FashionStore.API.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Options;

namespace FashionStore.API.Services
{
    public class AiStorefrontCacheService : IAiStorefrontCacheService
    {
        private const string CacheKey = "ai_storefront_popular_snapshot_v1";
        private static readonly TimeSpan VnOffset = TimeSpan.FromHours(7);
        private static readonly SemaphoreSlim RefreshLock = new(1, 1);

        private readonly AppDbContext _context;
        private readonly IMemoryCache _cache;
        private readonly AiAgentOptions _options;

        public AiStorefrontCacheService(
            AppDbContext context,
            IMemoryCache cache,
            IOptions<AiAgentOptions> options)
        {
            _context = context;
            _cache = cache;
            _options = options.Value;
        }

        public async Task<AiStorefrontPopularSnapshotDto> LaySnapshotCongKhaiAsync(
            CancellationToken cancellationToken)
        {
            if (_cache.TryGetValue(CacheKey, out AiStorefrontPopularSnapshotDto? cached) &&
                cached != null)
            {
                return cached;
            }

            await RefreshLock.WaitAsync(cancellationToken);
            try
            {
                if (_cache.TryGetValue(CacheKey, out cached) && cached != null)
                {
                    return cached;
                }

                AiStorefrontPopularSnapshotDto snapshot =
                    await TaoSnapshotMoiAsync(cancellationToken);

                int ttlMinutes = Math.Clamp(_options.CacheMinutes, 1, 15);
                _cache.Set(
                    CacheKey,
                    snapshot,
                    new MemoryCacheEntryOptions
                    {
                        AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(ttlMinutes),
                    });

                return snapshot;
            }
            finally
            {
                RefreshLock.Release();
            }
        }

        private async Task<AiStorefrontPopularSnapshotDto> TaoSnapshotMoiAsync(
            CancellationToken cancellationToken)
        {
            DateTimeOffset nowVn = DateTimeOffset.UtcNow.ToOffset(VnOffset);
            int ttlMinutes = Math.Clamp(_options.CacheMinutes, 1, 15);

            var sanPhamsDangBan = await _context.SanPhams
                .AsNoTracking()
                .Where(sp => sp.TrangThai == "dang_ban")
                .Select(sp => new PublicProductProjection
                {
                    Id = sp.Id,
                    Ten = sp.Ten,
                    Slug = sp.Slug,
                    DanhMuc = sp.DanhMuc != null ? sp.DanhMuc.Ten : string.Empty,
                    ThuongHieu = sp.ThuongHieu != null ? sp.ThuongHieu.Ten : null,
                    NoiBat = sp.NoiBat,
                    NgayTao = sp.NgayTao,
                    BienThes = sp.BienTheSanPhams
                        .Where(bt => bt.DangBan)
                        .Select(bt => new PublicVariantProjection
                        {
                            GiaBan = bt.GiaBan,
                            GiaNiemYet = bt.GiaNiemYet,
                            SoLuongTon = bt.SoLuongTon,
                            TenMauSac = bt.MauSac != null ? bt.MauSac.Ten : null,
                            TenKichCo = bt.KichCo != null ? bt.KichCo.TenHienThi : null,
                        })
                        .ToList(),
                    AnhUrls = sp.AnhSanPhams
                        .Select(a => a.DuongDanLuuTru)
                        .ToList(),
                })
                .ToListAsync(cancellationToken);

            var mapSanPham = sanPhamsDangBan.ToDictionary(x => x.Id, x => x);

            // Dem luot mua 30 ngay gan nhat (KHONG lay doanh thu hay du lieu khach hang)
            DateTimeOffset tu30NgayUtc = DateTimeOffset.UtcNow.AddDays(-30);
            var topBanChay30Ngay = await _context.ChiTietDonHangs
                .AsNoTracking()
                .Where(ct =>
                    ct.DonHang.NgayTao >= tu30NgayUtc &&
                    ct.DonHang.TrangThai != "da_huy" &&
                    ct.SanPhamId.HasValue &&
                    ct.SanPham != null &&
                    ct.SanPham.TrangThai == "dang_ban")
                .GroupBy(ct => ct.SanPhamId!.Value)
                .Select(g => new
                {
                    SanPhamId = g.Key,
                    TongSoLuong = g.Sum(x => x.SoLuong),
                })
                .OrderByDescending(x => x.TongSoLuong)
                .Take(10)
                .ToListAsync(cancellationToken);

            if (topBanChay30Ngay.Count == 0)
            {
                topBanChay30Ngay = await _context.ChiTietDonHangs
                    .AsNoTracking()
                    .Where(ct =>
                        ct.DonHang.TrangThai != "da_huy" &&
                        ct.SanPhamId.HasValue &&
                        ct.SanPham != null &&
                        ct.SanPham.TrangThai == "dang_ban")
                    .GroupBy(ct => ct.SanPhamId!.Value)
                    .Select(g => new
                    {
                        SanPhamId = g.Key,
                        TongSoLuong = g.Sum(x => x.SoLuong),
                    })
                    .OrderByDescending(x => x.TongSoLuong)
                    .Take(10)
                    .ToListAsync(cancellationToken);
            }

            List<AiPublicProductSummaryDto> banChayNhat = new();
            foreach (var item in topBanChay30Ngay)
            {
                if (mapSanPham.TryGetValue(item.SanPhamId, out var sp))
                {
                    banChayNhat.Add(MapSummary(sp, item.TongSoLuong));
                }
            }

            var noiBatHot = sanPhamsDangBan
                .Where(x => x.NoiBat)
                .OrderByDescending(x => x.NgayTao)
                .Take(10)
                .Select(x => MapSummary(x, null))
                .ToList();

            var moiNhat = sanPhamsDangBan
                .OrderByDescending(x => x.NgayTao)
                .Take(10)
                .Select(x => MapSummary(x, null))
                .ToList();

            var dangGiamGia = sanPhamsDangBan
                .Select(x => MapSummary(x, null))
                .Where(x => x.PhanTramGiamToiDa > 0)
                .OrderByDescending(x => x.PhanTramGiamToiDa)
                .Take(10)
                .ToList();

            var coMoHinh3D = sanPhamsDangBan
                .Where(HasModel3D)
                .OrderByDescending(x => x.NoiBat)
                .ThenByDescending(x => x.NgayTao)
                .Take(10)
                .Select(x => MapSummary(x, null))
                .ToList();

            var danhMucs = await _context.DanhMucs
                .AsNoTracking()
                .Where(x => x.DangHoatDong)
                .OrderBy(x => x.ThuTuHienThi)
                .ThenBy(x => x.Ten)
                .Select(x => new AiCatalogRefItemDto
                {
                    Id = x.Id,
                    Ten = x.Ten,
                    Slug = x.Slug,
                })
                .ToListAsync(cancellationToken);

            var thuongHieus = await _context.ThuongHieus
                .AsNoTracking()
                .Where(x => x.DangHoatDong)
                .OrderBy(x => x.Ten)
                .Select(x => new AiCatalogRefItemDto
                {
                    Id = x.Id,
                    Ten = x.Ten,
                    Slug = x.Slug,
                })
                .ToListAsync(cancellationToken);

            var mauSacs = await _context.MauSacs
                .AsNoTracking()
                .Where(x => x.DangHoatDong)
                .OrderBy(x => x.ThuTuHienThi)
                .ThenBy(x => x.Ten)
                .Select(x => new AiCatalogRefItemDto
                {
                    Id = x.Id,
                    Ten = x.Ten,
                    MaHex = x.MaHex,
                })
                .ToListAsync(cancellationToken);

            var kichCos = await _context.KichCos
                .AsNoTracking()
                .Where(x => x.DangHoatDong)
                .OrderBy(x => x.ThuTuHienThi)
                .ThenBy(x => x.Ma)
                .Select(x => new AiCatalogRefItemDto
                {
                    Id = x.Id,
                    Ten = x.TenHienThi,
                    Ma = x.Ma,
                })
                .ToListAsync(cancellationToken);

            return new AiStorefrontPopularSnapshotDto
            {
                CapNhatLucVn = nowVn,
                HetHanLucVn = nowVn.AddMinutes(ttlMinutes),
                BanChayNhat = banChayNhat,
                NoiBatHot = noiBatHot,
                MoiNhat = moiNhat,
                DangGiamGia = dangGiamGia,
                CoMoHinh3D = coMoHinh3D,
                DanhMucs = danhMucs,
                ThuongHieus = thuongHieus,
                MauSacs = mauSacs,
                KichCos = kichCos,
            };
        }

        private static bool HasModel3D(PublicProductProjection sp)
        {
            return sp.AnhUrls.Any(url =>
                !string.IsNullOrWhiteSpace(url) &&
                url.Split('?', '#')[0].EndsWith(".glb", StringComparison.OrdinalIgnoreCase));
        }

        private static AiPublicProductSummaryDto MapSummary(
            PublicProductProjection sp,
            int? tongLuotMua)
        {
            decimal giaThapNhat = sp.BienThes.Count > 0
                ? sp.BienThes.Min(bt => bt.GiaBan)
                : 0;
            decimal giaCaoNhat = sp.BienThes.Count > 0
                ? sp.BienThes.Max(bt => bt.GiaBan)
                : 0;

            var bienTheGiam = sp.BienThes
                .Where(bt => bt.GiaNiemYet.HasValue && bt.GiaNiemYet.Value > bt.GiaBan)
                .ToList();

            decimal? giaNiemYetThapNhat = bienTheGiam.Count > 0
                ? bienTheGiam.Min(bt => bt.GiaNiemYet!.Value)
                : null;

            decimal phanTramGiamToiDa = 0;
            if (bienTheGiam.Count > 0)
            {
                phanTramGiamToiDa = bienTheGiam
                    .Max(bt => Math.Round(
                        (bt.GiaNiemYet!.Value - bt.GiaBan) * 100m / bt.GiaNiemYet.Value,
                        0,
                        MidpointRounding.AwayFromZero));
            }

            return new AiPublicProductSummaryDto
            {
                Ten = sp.Ten,
                Slug = sp.Slug,
                DanhMuc = sp.DanhMuc,
                ThuongHieu = sp.ThuongHieu,
                GiaThapNhat = giaThapNhat,
                GiaCaoNhat = giaCaoNhat,
                GiaNiemYetThapNhat = giaNiemYetThapNhat,
                PhanTramGiamToiDa = phanTramGiamToiDa,
                ConHang = sp.BienThes.Any(bt => bt.SoLuongTon > 0),
                CoMoHinh3D = HasModel3D(sp),
                MauSacs = sp.BienThes
                    .Select(bt => bt.TenMauSac)
                    .Where(x => !string.IsNullOrWhiteSpace(x))
                    .Distinct(StringComparer.OrdinalIgnoreCase)
                    .Cast<string>()
                    .ToList(),
                KichCos = sp.BienThes
                    .Select(bt => bt.TenKichCo)
                    .Where(x => !string.IsNullOrWhiteSpace(x))
                    .Distinct(StringComparer.OrdinalIgnoreCase)
                    .Cast<string>()
                    .ToList(),
                TongLuotMua = tongLuotMua,
            };
        }

        private sealed class PublicProductProjection
        {
            public Guid Id { get; set; }
            public string Ten { get; set; } = string.Empty;
            public string Slug { get; set; } = string.Empty;
            public string DanhMuc { get; set; } = string.Empty;
            public string? ThuongHieu { get; set; }
            public bool NoiBat { get; set; }
            public DateTimeOffset NgayTao { get; set; }
            public List<PublicVariantProjection> BienThes { get; set; } = new();
            public List<string> AnhUrls { get; set; } = new();
        }

        private sealed class PublicVariantProjection
        {
            public decimal GiaBan { get; set; }
            public decimal? GiaNiemYet { get; set; }
            public int SoLuongTon { get; set; }
            public string? TenMauSac { get; set; }
            public string? TenKichCo { get; set; }
        }
    }
}
