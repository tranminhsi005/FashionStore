import {
  adminGet,
  adminPost,
  adminPut,
  adminPatch,
  adminDelete,
} from "./adminService";

export function layDanhSachSanPhamAdmin(tuKhoa = "") {
  const params = {};
  if (tuKhoa.trim()) {
    params.tuKhoa = tuKhoa.trim();
  }
  return adminGet("/admin/san-pham", { params });
}

export function layChiTietSanPhamAdmin(id) {
  return adminGet(`/admin/san-pham/${id}`);
}

export function taoSanPhamAdmin(thongTin) {
  return adminPost("/admin/san-pham", thongTin);
}

export function capNhatSanPhamAdmin(id, thongTin) {
  return adminPut(`/admin/san-pham/${id}`, thongTin);
}

export function capNhatTrangThaiSanPhamAdmin(id, trangThai) {
  return adminPatch(`/admin/san-pham/${id}/trang-thai`, { trangThai });
}

export function themBienTheAdmin(sanPhamId, thongTin) {
  return adminPost(`/admin/san-pham/${sanPhamId}/bien-the`, thongTin);
}

export function capNhatBienTheAdmin(bienTheId, thongTin) {
  return adminPut(`/admin/bien-the/${bienTheId}`, thongTin);
}

export function ngungBienTheAdmin(bienTheId) {
  return adminDelete(`/admin/bien-the/${bienTheId}`);
}

export function layDanhSachDanhMucAdmin() {
  return adminGet("/danh-muc");
}

export function layDanhSachThuongHieuAdmin() {
  return adminGet("/admin/thuong-hieu");
}

export function layDanhSachKichCoAdmin() {
  return adminGet("/admin/kich-co");
}

export function layDanhSachMauSacAdmin() {
  return adminGet("/admin/mau-sac");
}
