import { adminGet, adminPost, adminPut, adminDelete } from "./adminService";

const CAC_ENDPOINT = {
  "danh-muc": {
    endpoint: "/danh-muc",
    params: { baoGomNgungHoatDong: true },
  },
  "thuong-hieu": { endpoint: "/admin/thuong-hieu" },
  "kich-co": { endpoint: "/admin/kich-co" },
  "mau-sac": { endpoint: "/admin/mau-sac" },
};

function layCauHinh(loai) {
  const cauHinh = CAC_ENDPOINT[loai];
  if (!cauHinh) {
    throw new Error("Loại danh mục không hợp lệ.");
  }
  return cauHinh;
}

export function layDanhSachCatalogAdmin(loai) {
  const cauHinh = layCauHinh(loai);
  return adminGet(cauHinh.endpoint, { params: cauHinh.params || {} });
}

export function taoCatalogAdmin(loai, thongTin) {
  return adminPost(layCauHinh(loai).endpoint, thongTin);
}

export function capNhatCatalogAdmin(loai, id, thongTin) {
  return adminPut(`${layCauHinh(loai).endpoint}/${id}`, thongTin);
}

export function ngungCatalogAdmin(loai, id) {
  return adminDelete(`${layCauHinh(loai).endpoint}/${id}`);
}
