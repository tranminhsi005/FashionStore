import axiosClient, { layDuLieuPhanHoi } from "../api/axiosClient";

export async function layDanhSachDiaChi() {
  return layDuLieuPhanHoi(await axiosClient.get("/dia-chi"));
}

export async function themDiaChi(thongTin) {
  return layDuLieuPhanHoi(await axiosClient.post("/dia-chi", thongTin));
}

export async function capNhatDiaChi(id, thongTin) {
  return layDuLieuPhanHoi(await axiosClient.put(`/dia-chi/${id}`, thongTin));
}

export async function datDiaChiMacDinh(id) {
  return layDuLieuPhanHoi(await axiosClient.put(`/dia-chi/${id}/mac-dinh`));
}

export async function xoaDiaChi(id) {
  return layDuLieuPhanHoi(await axiosClient.delete(`/dia-chi/${id}`));
}
