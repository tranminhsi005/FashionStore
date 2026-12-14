using System.Globalization;
using FashionStore.API.Data;
using FashionStore.API.DTOs.Reports;
using FashionStore.API.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace FashionStore.API.Services
{
    public class BaoCaoAdminService : IBaoCaoAdminService
    {
        private static readonly TimeSpan VnOffset = TimeSpan.FromHours(7);

        private static readonly (string Ma, string Nhan)[] DanhSachTrangThaiDon =
        {
            ("cho_xac_nhan", "Chờ xác nhận"),
            ("da_xac_nhan", "Đã xác nhận"),
            ("dang_chuan_bi", "Đang chuẩn bị"),
            ("dang_giao", "Đang giao"),
            ("da_giao", "Đã giao"),
            ("da_huy", "Đã hủy"),
        };

        private static readonly string[] TenThuTrongTuan =
        {
            "T2",
            "T3",
            "T4",
            "T5",
            "T6",
            "T7",
            "CN",
        };

        private readonly AppDbContext _context;

        public BaoCaoAdminService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<BaoCaoTongQuanAdminResponseDto> LayBaoCaoTongQuanAsync(
            string? ky,
            int? nam,
            int? thang,
            string? ngay,
            CancellationToken cancellationToken)
        {
            DateTimeOffset hienTaiVn = DateTimeOffset.UtcNow.ToOffset(VnOffset);
            string kyChuan = (ky ?? "thang").Trim().ToLowerInvariant();
            if (kyChuan is not ("tuan" or "thang" or "nam"))
            {
                kyChuan = "thang";
            }

            int namChon = Math.Clamp(nam ?? hienTaiVn.Year, 2020, 2100);
            int thangChon = Math.Clamp(thang ?? hienTaiVn.Month, 1, 12);

            DateTime ngayThamChieuDate = hienTaiVn.Date;
            if (!string.IsNullOrWhiteSpace(ngay) &&
                DateTime.TryParseExact(
                    ngay.Trim(),
                    "yyyy-MM-dd",
                    CultureInfo.InvariantCulture,
                    DateTimeStyles.None,
                    out DateTime parsedDate))
            {
                ngayThamChieuDate = parsedDate.Date;
            }

            DateTimeOffset tuNgayVn;
            DateTimeOffset denNgayVn;
            string nhanKy;
            int soCotBieuDo;

            if (kyChuan == "tuan")
            {
                int lechTuThuHai = ((int)ngayThamChieuDate.DayOfWeek + 6) % 7;
                DateTime dauTuan = ngayThamChieuDate.AddDays(-lechTuThuHai);
                tuNgayVn = new DateTimeOffset(dauTuan, VnOffset);
                denNgayVn = tuNgayVn.AddDays(7);
                DateTimeOffset chuNhatVn = denNgayVn.AddDays(-1);
                nhanKy = $"Tuần {tuNgayVn:dd/MM} – {chuNhatVn:dd/MM/yyyy}";
                namChon = tuNgayVn.Year;
                thangChon = tuNgayVn.Month;
                soCotBieuDo = 7;
            }
            else if (kyChuan == "nam")
            {
                tuNgayVn = new DateTimeOffset(namChon, 1, 1, 0, 0, 0, VnOffset);
                denNgayVn = tuNgayVn.AddYears(1);
                nhanKy = $"Năm {namChon}";
                soCotBieuDo = 12;
            }
            else
            {
                tuNgayVn = new DateTimeOffset(namChon, thangChon, 1, 0, 0, 0, VnOffset);
                denNgayVn = tuNgayVn.AddMonths(1);
                nhanKy = $"Tháng {thangChon:D2}/{namChon}";
                soCotBieuDo = DateTime.DaysInMonth(namChon, thangChon);
            }

            DateTimeOffset tuNgayUtc = tuNgayVn.ToUniversalTime();
            DateTimeOffset denNgayUtc = denNgayVn.ToUniversalTime();

            var donHangsTrongKy = await _context.DonHangs
                .AsNoTracking()
                .Where(x => x.NgayTao >= tuNgayUtc && x.NgayTao < denNgayUtc)
                .Select(x => new
                {
                    x.Id,
                    x.TrangThai,
                    x.TrangThaiThanhToan,
                    x.TongThanhToan,
                    x.NgayTao,
                })
                .ToListAsync(cancellationToken);

            var chiTietsTrongKy = await _context.ChiTietDonHangs
                .AsNoTracking()
                .Where(x =>
                    x.DonHang.NgayTao >= tuNgayUtc &&
                    x.DonHang.NgayTao < denNgayUtc &&
                    x.DonHang.TrangThai != "da_huy")
                .Select(x => new
                {
                    x.DonHangId,
                    x.SanPhamId,
                    x.TenSanPham,
                    x.SoLuong,
                    x.ThanhTien,
                    NgayTao = x.DonHang.NgayTao,
                })
                .ToListAsync(cancellationToken);

            int tongSanPhamHienCo = await _context.SanPhams
                .AsNoTracking()
                .CountAsync(cancellationToken);

            int sanPhamDangBan = await _context.SanPhams
                .AsNoTracking()
                .CountAsync(x => x.TrangThai == "dang_ban", cancellationToken);

            int sanPhamMoiTrongKy = await _context.SanPhams
                .AsNoTracking()
                .CountAsync(x => x.NgayTao >= tuNgayUtc && x.NgayTao < denNgayUtc, cancellationToken);

            var bienThes = await _context.BienTheSanPhams
                .AsNoTracking()
                .Select(x => new
                {
                    x.Id,
                    x.SanPhamId,
                    TenSanPham = x.SanPham.Ten,
                    x.Sku,
                    TenKichCo = x.KichCo != null ? x.KichCo.TenHienThi : null,
                    TenMauSac = x.MauSac != null ? x.MauSac.Ten : null,
                    x.SoLuongTon,
                    x.DangBan,
                })
                .ToListAsync(cancellationToken);

            var lichSuKhoTrongKy = await _context.LichSuTonKhos
                .AsNoTracking()
                .Where(x => x.NgayTao >= tuNgayUtc && x.NgayTao < denNgayUtc)
                .Select(x => new
                {
                    x.LoaiGiaoDich,
                    x.SoLuongThayDoi,
                    x.NgayTao,
                })
                .ToListAsync(cancellationToken);

            // 1. Bao cao Don hang
            int tongSoDon = donHangsTrongKy.Count;
            int donHoanThanh = donHangsTrongKy.Count(x => x.TrangThai == "da_giao");
            int donDaHuy = donHangsTrongKy.Count(x => x.TrangThai == "da_huy");
            int donDangXuLy = Math.Max(0, tongSoDon - donHoanThanh - donDaHuy);

            var donHopLe = donHangsTrongKy.Where(x => x.TrangThai != "da_huy").ToList();
            decimal tongDoanhThu = donHopLe.Sum(x => x.TongThanhToan);
            decimal doanhThuThucNhan = donHopLe
                .Where(x => x.TrangThai == "da_giao" || x.TrangThaiThanhToan == "da_thanh_toan")
                .Sum(x => x.TongThanhToan);

            decimal giaTriTrungBinhDon = donHopLe.Count > 0
                ? Math.Round(tongDoanhThu / donHopLe.Count, 0, MidpointRounding.AwayFromZero)
                : 0;
            decimal tyLeHuy = tongSoDon > 0
                ? Math.Round(donDaHuy * 100m / tongSoDon, 1, MidpointRounding.AwayFromZero)
                : 0;

            var theoTrangThai = DanhSachTrangThaiDon
                .Select(tt =>
                {
                    int soLuong = donHangsTrongKy.Count(x => x.TrangThai == tt.Ma);
                    return new ThongKeTrangThaiDonDto
                    {
                        TrangThai = tt.Ma,
                        Nhan = tt.Nhan,
                        SoLuong = soLuong,
                        TyLePhanTram = tongSoDon > 0
                            ? Math.Round(soLuong * 100m / tongSoDon, 1, MidpointRounding.AwayFromZero)
                            : 0,
                    };
                })
                .ToList();

            var bieuDoDonHang = new List<DiemBieuDoDonHangDto>(soCotBieuDo);
            var bieuDoTonKho = new List<DiemBieuDoTonKhoDto>(soCotBieuDo);

            for (int i = 0; i < soCotBieuDo; i++)
            {
                string nhanCot = kyChuan switch
                {
                    "tuan" => $"{TenThuTrongTuan[i]} ({tuNgayVn.AddDays(i):dd/MM})",
                    "nam" => $"T{i + 1}",
                    _ => $"{i + 1:D2}",
                };

                bieuDoDonHang.Add(new DiemBieuDoDonHangDto { Nhan = nhanCot });
                bieuDoTonKho.Add(new DiemBieuDoTonKhoDto { Nhan = nhanCot });
            }

            foreach (var don in donHangsTrongKy)
            {
                int idx = LayChiSoCot(don.NgayTao, kyChuan, tuNgayVn, soCotBieuDo);
                if (idx < 0) continue;

                bieuDoDonHang[idx].SoDon += 1;
                if (don.TrangThai != "da_huy")
                {
                    bieuDoDonHang[idx].DoanhThu += don.TongThanhToan;
                }
            }

            foreach (var ct in chiTietsTrongKy)
            {
                int idx = LayChiSoCot(ct.NgayTao, kyChuan, tuNgayVn, soCotBieuDo);
                if (idx < 0) continue;

                bieuDoDonHang[idx].SoSanPhamBan += ct.SoLuong;
            }

            // 2. Bao cao San pham
            int tongSoLuongDaBan = chiTietsTrongKy.Sum(x => x.SoLuong);
            var nhomSanPhamBan = chiTietsTrongKy
                .GroupBy(x => new { x.SanPhamId, Ten = string.IsNullOrWhiteSpace(x.TenSanPham) ? "Sản phẩm" : x.TenSanPham })
                .Select(g => new TopSanPhamBanChayDto
                {
                    SanPhamId = g.Key.SanPhamId,
                    TenSanPham = g.Key.Ten,
                    SoLuongBan = g.Sum(x => x.SoLuong),
                    DoanhThu = g.Sum(x => x.ThanhTien),
                    SoDonHang = g.Select(x => x.DonHangId).Distinct().Count(),
                })
                .OrderByDescending(x => x.SoLuongBan)
                .ThenByDescending(x => x.DoanhThu)
                .ToList();

            // 3. Bao cao Ton kho
            int tongNhapTrongKy = 0;
            int tongXuatBanTrongKy = 0;
            int tongXuatThuCongTrongKy = 0;
            int tongHoanHuyTrongKy = 0;
            int tongDieuChinhTrongKy = 0;

            foreach (var gd in lichSuKhoTrongKy)
            {
                int idx = LayChiSoCot(gd.NgayTao, kyChuan, tuNgayVn, soCotBieuDo);
                string loai = (gd.LoaiGiaoDich ?? string.Empty).Trim().ToLowerInvariant();

                switch (loai)
                {
                    case "nhap_hang":
                    {
                        int sl = Math.Abs(gd.SoLuongThayDoi);
                        tongNhapTrongKy += sl;
                        if (idx >= 0) bieuDoTonKho[idx].NhapKho += sl;
                        break;
                    }
                    case "huy_don":
                    {
                        int sl = Math.Abs(gd.SoLuongThayDoi);
                        tongHoanHuyTrongKy += sl;
                        if (idx >= 0) bieuDoTonKho[idx].NhapKho += sl;
                        break;
                    }
                    case "dat_hang":
                    {
                        int sl = Math.Abs(gd.SoLuongThayDoi);
                        tongXuatBanTrongKy += sl;
                        if (idx >= 0) bieuDoTonKho[idx].XuatKho += sl;
                        break;
                    }
                    case "xuat_hang":
                    {
                        int sl = Math.Abs(gd.SoLuongThayDoi);
                        tongXuatThuCongTrongKy += sl;
                        if (idx >= 0) bieuDoTonKho[idx].XuatKho += sl;
                        break;
                    }
                    default:
                    {
                        tongDieuChinhTrongKy += gd.SoLuongThayDoi;
                        if (idx >= 0)
                        {
                            if (gd.SoLuongThayDoi >= 0)
                            {
                                bieuDoTonKho[idx].NhapKho += gd.SoLuongThayDoi;
                            }
                            else
                            {
                                bieuDoTonKho[idx].XuatKho += Math.Abs(gd.SoLuongThayDoi);
                            }
                        }
                        break;
                    }
                }
            }

            var canhBaoTonThap = bienThes
                .Where(x => x.DangBan && x.SoLuongTon <= 5)
                .OrderBy(x => x.SoLuongTon)
                .ThenBy(x => x.TenSanPham)
                .ThenBy(x => x.Sku)
                .Take(8)
                .Select(x => new CanhBaoTonThapDto
                {
                    BienTheId = x.Id,
                    SanPhamId = x.SanPhamId,
                    TenSanPham = x.TenSanPham,
                    Sku = x.Sku,
                    TenKichCo = x.TenKichCo,
                    TenMauSac = x.TenMauSac,
                    SoLuongTon = x.SoLuongTon,
                })
                .ToList();

            return new BaoCaoTongQuanAdminResponseDto
            {
                KyBaoCao = kyChuan,
                NhanKy = nhanKy,
                TuNgay = tuNgayVn,
                DenNgay = denNgayVn.AddTicks(-1),
                Nam = namChon,
                Thang = thangChon,
                NgayThamChieu = ngayThamChieuDate.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
                DonHang = new BaoCaoDonHangDto
                {
                    TongSoDon = tongSoDon,
                    DonHoanThanh = donHoanThanh,
                    DonDangXuLy = donDangXuLy,
                    DonDaHuy = donDaHuy,
                    TongDoanhThu = tongDoanhThu,
                    DoanhThuThucNhan = doanhThuThucNhan,
                    GiaTriTrungBinhDon = giaTriTrungBinhDon,
                    TyLeHuy = tyLeHuy,
                    TheoTrangThai = theoTrangThai,
                    BieuDoThoiGian = bieuDoDonHang,
                },
                SanPham = new BaoCaoSanPhamDto
                {
                    TongSanPhamHienCo = tongSanPhamHienCo,
                    SanPhamDangBan = sanPhamDangBan,
                    SanPhamMoiTrongKy = sanPhamMoiTrongKy,
                    TongSoLuongDaBan = tongSoLuongDaBan,
                    SoSanPhamCoPhatSinhBan = nhomSanPhamBan.Count,
                    TopSanPhamBanChay = nhomSanPhamBan.Take(8).ToList(),
                },
                TonKho = new BaoCaoTonKhoDto
                {
                    TongBienThe = bienThes.Count,
                    TongSoLuongTonHienTai = bienThes.Sum(x => Math.Max(0, x.SoLuongTon)),
                    BienTheSapHetHang = bienThes.Count(x => x.SoLuongTon > 0 && x.SoLuongTon <= 5),
                    BienTheHetHang = bienThes.Count(x => x.SoLuongTon <= 0),
                    TongNhapTrongKy = tongNhapTrongKy,
                    TongXuatBanTrongKy = tongXuatBanTrongKy,
                    TongXuatThuCongTrongKy = tongXuatThuCongTrongKy,
                    TongHoanHuyTrongKy = tongHoanHuyTrongKy,
                    TongDieuChinhTrongKy = tongDieuChinhTrongKy,
                    BieuDoTonKho = bieuDoTonKho,
                    CanhBaoTonThap = canhBaoTonThap,
                },
            };
        }

        private static int LayChiSoCot(
            DateTimeOffset thoiGianUtc,
            string kyChuan,
            DateTimeOffset tuNgayVn,
            int soCotBieuDo)
        {
            DateTimeOffset vnTime = thoiGianUtc.ToOffset(VnOffset);
            int idx = kyChuan switch
            {
                "tuan" => (int)(vnTime.Date - tuNgayVn.Date).TotalDays,
                "nam" => vnTime.Month - 1,
                _ => vnTime.Day - 1,
            };

            return idx >= 0 && idx < soCotBieuDo ? idx : -1;
        }
    }
}
