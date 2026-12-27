import axiosClient, { layDuLieuPhanHoi } from "../api/axiosClient";

export async function taoDonHang(thongTin) {
  const payload = {
    diaChiGiaoHangId: thongTin.diaChiGiaoHangId,
    phuongThucThanhToan: thongTin.phuongThucThanhToan || "cod",
    ghiChuKhachHang: thongTin.ghiChuKhachHang || null,
    khoaIdempotent: thongTin.khoaIdempotent,
  };

  if (Array.isArray(thongTin.gioHangChiTietIds)) {
    payload.gioHangChiTietIds = thongTin.gioHangChiTietIds;
  }

  return layDuLieuPhanHoi(await axiosClient.post("/don-hang/checkout", payload));
}

export async function layDanhSachDonHang(params = {}) {
  return layDuLieuPhanHoi(
    await axiosClient.get("/don-hang", {
      params: {
        trang: params.trang || 1,
        kichThuocTrang: params.kichThuocTrang || 10,
        trangThai: params.trangThai || undefined,
      },
    }),
  );
}

export async function layChiTietDonHang(id) {
  return layDuLieuPhanHoi(await axiosClient.get(`/don-hang/${id}`));
}

export async function huyDonHang(id, lyDoHuy) {
  return layDuLieuPhanHoi(
    await axiosClient.put(`/don-hang/${id}/huy`, { lyDoHuy }),
  );
}
