using FashionStore.API.DTOs.Common;

namespace FashionStore.API.Helpers
{
    public static class PaginationHelper
    {
        public static void KiemTraThamSo(
            int trang,
            int kichThuocTrang,
            int kichThuocToiDa,
            Func<string, Exception> taoLoi)
        {
            if (trang < 1)
            {
                throw taoLoi("Số trang phải lớn hơn hoặc bằng 1.");
            }

            if (kichThuocTrang < 1 || kichThuocTrang > kichThuocToiDa)
            {
                throw taoLoi($"Kích thước trang phải từ 1 đến {kichThuocToiDa}.");
            }
        }

        public static int TinhViTriBoQua(
            int trang,
            int kichThuocTrang,
            Func<string, Exception> taoLoi,
            string thongBaoVuotGioiHan = "Số trang vượt quá giới hạn.")
        {
            long viTriBoQua = ((long)trang - 1) * kichThuocTrang;

            if (viTriBoQua > int.MaxValue)
            {
                throw taoLoi(thongBaoVuotGioiHan);
            }

            return (int)viTriBoQua;
        }

        public static PhanTrangResponseDto<T> TaoKetQua<T>(
            List<T> items,
            int trang,
            int kichThuocTrang,
            int tongSoBanGhi)
        {
            return new PhanTrangResponseDto<T>
            {
                Items = items,
                Trang = trang,
                KichThuocTrang = kichThuocTrang,
                TongSoBanGhi = tongSoBanGhi,
                TongSoTrang = (int)Math.Ceiling(tongSoBanGhi / (double)kichThuocTrang)
            };
        }
    }
}
