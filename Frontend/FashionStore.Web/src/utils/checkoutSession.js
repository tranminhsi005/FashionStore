export const CHECKOUT_KEY_STORAGE = "fashionstore_checkout_key";
export const SELECTED_CART_IDS_STORAGE = "fashionstore_selected_cart_ids";

export function docMucGioHangDaChon() {
  try {
    const raw = sessionStorage.getItem(SELECTED_CART_IDS_STORAGE);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function luuMucGioHangDaChon(ids) {
  try {
    sessionStorage.setItem(SELECTED_CART_IDS_STORAGE, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

export function xoaMucGioHangDaChon() {
  try {
    sessionStorage.removeItem(SELECTED_CART_IDS_STORAGE);
  } catch {
    // Ignore storage errors
  }
}

export function xoaKhoaThanhToan() {
  try {
    sessionStorage.removeItem(CHECKOUT_KEY_STORAGE);
  } catch {
    // Ignore storage errors
  }
}

function taoKhoaIdempotent() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (kyTu) => {
    const ngauNhien = Math.floor(Math.random() * 16);
    const giaTri = kyTu === "x" ? ngauNhien : (ngauNhien & 0x3) | 0x8;
    return giaTri.toString(16);
  });
}

export function layHoacTaoKhoaThanhToan() {
  try {
    const khoaDaLuu = sessionStorage.getItem(CHECKOUT_KEY_STORAGE);
    if (khoaDaLuu) return khoaDaLuu;
    const khoaMoi = taoKhoaIdempotent();
    sessionStorage.setItem(CHECKOUT_KEY_STORAGE, khoaMoi);
    return khoaMoi;
  } catch {
    return taoKhoaIdempotent();
  }
}

export function laMucGioHangCoTheMua(item) {
  return Boolean(
    item?.conTheMua && item.soLuongTon > 0 && item.soLuong <= item.soLuongTon,
  );
}
