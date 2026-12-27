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

                _cache.Set(
                    CacheKey,
                    snapshot,
                    new MemoryCacheEntryOptions
                    {
                        AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(LaySoPhutCache()),
                    });

                return snapshot;
            }
            finally
            {
                RefreshLock.Release();
            }
        }

        private int LaySoPhutCache() => Math.Clamp(_options.CacheMinutes, 1, 15);

        private async Task<AiStorefrontPopularSnapshotDto> TaoSnapshotMoiAsync(
            CancellationToken cancellationToken)
        {
            DateTimeOffset nowVn = DateTimeOffset.UtcNow.ToOffset(VnOffset);
            int ttlMinutes = LaySoPhutCache();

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
            var topBanChay = await LayTopBanChayAsync(DateTimeOffset.UtcNow.AddDays(-30), cancellationToken);
            if (topBanChay.Count == 0)
            {
                topBanChay = await LayTopBanChayAsync(null, cancellationToken);
            }

            var banChayNhat = new List<AiPublicProductSummaryDto>();
            foreach (var item in topBanChay)
            {
                if (mapSanPham.TryGetValue(item.SanPhamId, out var sp))
                {
                    banChayNhat.Add(MapSummary(sp, item.TongSoLuong));
                }
            }

            var summaries = sanPhamsDangBan.Select(x => (Product: x, Summary: MapSummary(x, null))).ToList();

            var noiBatHot = summaries
                .Where(x => x.Product.NoiBat)
                .OrderByDescending(x => x.Product.NgayTao)
                .Take(10)
                .Select(x => x.Summary)
                .ToList();

            var moiNhat = summaries
                .OrderByDescending(x => x.Product.NgayTao)
                .Take(10)
                .Select(x => x.Summary)
                .ToList();

            var dangGiamGia = summaries
                .Select(x => x.Summary)
                .Where(x => x.PhanTramGiamToiDa > 0)
                .OrderByDescending(x => x.PhanTramGiamToiDa)
                .Take(10)
                .ToList();

            var coMoHinh3D = summaries
                .Where(x => HasModel3D(x.Product))
                .OrderByDescending(x => x.Product.NoiBat)
                .ThenByDescending(x => x.Product.NgayTao)
                .Take(10)
                .Select(x => x.Summary)
                .ToList();

            var danhMucs = await _context.DanhMucs
                .AsNoTracking()
                .Where(x => x.DangHoatDong)
                .OrderBy(x => x.ThuTuHienThi)
                .ThenBy(x => x.Ten)
                .Select(x => new AiCatalogRefItemDto { Id = x.Id, Ten = x.Ten, Slug = x.Slug })
                .ToListAsync(cancellationToken);

            var thuongHieus = await _context.ThuongHieus
                .AsNoTracking()
                .Where(x => x.DangHoatDong)
                .OrderBy(x => x.Ten)
                .Select(x => new AiCatalogRefItemDto { Id = x.Id, Ten = x.Ten, Slug = x.Slug })
                .ToListAsync(cancellationToken);

            var mauSacs = await _context.MauSacs
                .AsNoTracking()
                .Where(x => x.DangHoatDong)
                .OrderBy(x => x.ThuTuHienThi)
                .ThenBy(x => x.Ten)
                .Select(x => new AiCatalogRefItemDto { Id = x.Id, Ten = x.Ten, MaHex = x.MaHex })
                .ToListAsync(cancellationToken);

            var kichCos = await _context.KichCos
                .AsNoTracking()
                .Where(x => x.DangHoatDong)
                .OrderBy(x => x.ThuTuHienThi)
                .ThenBy(x => x.Ma)
                .Select(x => new AiCatalogRefItemDto { Id = x.Id, Ten = x.TenHienThi, Ma = x.Ma })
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

        private Task<List<TopBanChayProjection>> LayTopBanChayAsync(
            DateTimeOffset? tuNgayUtc,
            CancellationToken cancellationToken)
        {
            var query = _context.ChiTietDonHangs
                .AsNoTracking()
                .Where(ct =>
                    ct.DonHang.TrangThai != "da_huy" &&
                    ct.SanPhamId.HasValue &&
                    ct.SanPham != null &&
                    ct.SanPham.TrangThai == "dang_ban");

            if (tuNgayUtc.HasValue)
            {
                DateTimeOffset mocThoiGian = tuNgayUtc.Value;
                query = query.Where(ct => ct.DonHang.NgayTao >= mocThoiGian);
            }

            return query
                .GroupBy(ct => ct.SanPhamId!.Value)
                .Select(g => new TopBanChayProjection
                {
                    SanPhamId = g.Key,
                    TongSoLuong = g.Sum(x => x.SoLuong),
                })
                .OrderByDescending(x => x.TongSoLuong)
                .Take(10)
                .ToListAsync(cancellationToken);
        }

        private static bool HasModel3D(PublicProductProjection sp)
        {
            return sp.AnhUrls.Any(url =>
                !string.IsNullOrWhiteSpace(url) &&
                url.Split('?', '#')[0].EndsWith(".glb", StringComparison.OrdinalIgnoreCase));
        }

        private static List<string> LayGiaTriDuyNhat(IEnumerable<string?> values)
        {
            return values
                .Where(x => !string.IsNullOrWhiteSpace(x))
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .Cast<string>()
                .ToList();
        }

        private static AiPublicProductSummaryDto MapSummary(
            PublicProductProjection sp,
            int? tongLuotMua)
        {
            decimal giaThapNhat = sp.BienThes.Count > 0 ? sp.BienThes.Min(bt => bt.GiaBan) : 0;
            decimal giaCaoNhat = sp.BienThes.Count > 0 ? sp.BienThes.Max(bt => bt.GiaBan) : 0;

            var bienTheGiam = sp.BienThes
                .Where(bt => bt.GiaNiemYet.HasValue && bt.GiaNiemYet.Value > bt.GiaBan)
                .ToList();

            decimal? giaNiemYetThapNhat = bienTheGiam.Count > 0
                ? bienTheGiam.Min(bt => bt.GiaNiemYet!.Value)
                : null;

            decimal phanTramGiamToiDa = bienTheGiam.Count > 0
                ? bienTheGiam.Max(bt => Math.Round(
                    (bt.GiaNiemYet!.Value - bt.GiaBan) * 100m / bt.GiaNiemYet.Value,
                    0,
                    MidpointRounding.AwayFromZero))
                : 0;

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
                MauSacs = LayGiaTriDuyNhat(sp.BienThes.Select(bt => bt.TenMauSac)),
                KichCos = LayGiaTriDuyNhat(sp.BienThes.Select(bt => bt.TenKichCo)),
                TongLuotMua = tongLuotMua,
            };
        }

        private sealed class TopBanChayProjection
        {
            public Guid SanPhamId { get; set; }
            public int TongSoLuong { get; set; }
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
