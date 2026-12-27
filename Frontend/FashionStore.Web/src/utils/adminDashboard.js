export const DANH_SACH_THANG = Array.from({ length: 12 }, (_, idx) => idx + 1);

export const NHAN_CHU_KY_BIEU_DO = {
  tuan: "ngày trong tuần",
  nam: "12 tháng",
  thang: "ngày trong tháng",
};

const MAU_THANH_TRANG_THAI = {
  da_giao: "bg-emerald-600",
  dang_giao: "bg-[#2E54B8]",
  dang_chuan_bi: "bg-[#0A1A3C]",
  da_xac_nhan: "bg-[#0A1A3C]",
  da_huy: "bg-rose-500",
};

function dinhDangNgayInput(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function layNgayHomNayVnInput() {
  return dinhDangNgayInput(new Date());
}

export function dichChuyenNgay(isoDate, deltaDays) {
  const parts = String(isoDate || "")
    .split("-")
    .map(Number);
  const base =
    parts.length === 3 && parts.every((n) => !Number.isNaN(n))
      ? new Date(parts[0], parts[1] - 1, parts[2])
      : new Date();
  base.setDate(base.getDate() + deltaDays);
  return dinhDangNgayInput(base);
}

export function dinhDangSoNgan(num) {
  return Number(num || 0).toLocaleString("vi-VN");
}

export function dinhDangDieuChinhRong(giaTri) {
  return Number(giaTri || 0) > 0
    ? `+${dinhDangSoNgan(giaTri)}`
    : dinhDangSoNgan(giaTri);
}

export function mauThanhTrangThaiDon(trangThai) {
  return MAU_THANH_TRANG_THAI[trangThai] || "bg-[#FF5B1A]";
}

export function taoThamSoBaoCao({ ky, ngay, nam, thang }) {
  if (ky === "tuan") return { ky, ngay };
  if (ky === "nam") return { ky, nam };
  return { ky, nam, thang };
}

export function tinhPhanTramCot(giaTri, giaTriLonNhat) {
  return giaTri > 0 ? Math.max(6, Math.round((giaTri / giaTriLonNhat) * 100)) : 2;
}

export function layLopCotBieuDoDon(rawVal, chiSoBieuDoDon, active) {
  if (rawVal === 0) return "bg-[#0A1A3C]/10";
  if (chiSoBieuDoDon === "doanhThu") {
    return active ? "bg-[#0A1A3C]" : "bg-[#FF5B1A]";
  }
  return active ? "bg-[#FF5B1A]" : "bg-[#0A1A3C]";
}

export function layLopCotKho(giaTri, active, mauMacDinh, mauHover, mauRong) {
  if (giaTri <= 0) return mauRong;
  return active ? mauHover : mauMacDinh;
}

export function dinhDangNhanCot(nhan, ky) {
  return ky === "tuan" ? nhan.split(" ")[0] : nhan;
}
