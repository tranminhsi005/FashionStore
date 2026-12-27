import axiosClient, { layDuLieuPhanHoi } from "../api/axiosClient";

export async function layGioHang() {
  return layDuLieuPhanHoi(await axiosClient.get("/gio-hang"));
}

export async function themVaoGioHang(bienTheSanPhamId, soLuong = 1) {
  return layDuLieuPhanHoi(
    await axiosClient.post("/gio-hang/items", { bienTheSanPhamId, soLuong }),
  );
}

export async function capNhatSoLuong(chiTietGioHangId, soLuong) {
  return layDuLieuPhanHoi(
    await axiosClient.put(`/gio-hang/items/${chiTietGioHangId}`, { soLuong }),
  );
}

export async function xoaSanPhamKhoiGioHang(chiTietGioHangId) {
  return layDuLieuPhanHoi(
    await axiosClient.delete(`/gio-hang/items/${chiTietGioHangId}`),
  );
}

export async function xoaTatCaGioHang() {
  return layDuLieuPhanHoi(await axiosClient.delete("/gio-hang"));
}
