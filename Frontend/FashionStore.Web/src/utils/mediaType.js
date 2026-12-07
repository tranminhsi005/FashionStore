export function laMoHinh3D(itemOrUrl) {
  if (!itemOrUrl) {
    return false;
  }

  if (typeof itemOrUrl === "object" && itemOrUrl.loaiMedia) {
    return itemOrUrl.loaiMedia === "mo_hinh_3d";
  }

  const raw =
    typeof itemOrUrl === "string"
      ? itemOrUrl
      : itemOrUrl.duongDanAnh || itemOrUrl.name || "";

  if (!raw) {
    return false;
  }

  const clean = raw.split("?")[0].split("#")[0].trim().toLowerCase();
  return clean.endsWith(".glb");
}

export function tachMediaSanPham(danhSach = []) {
  const danhSachAnh2D = [];
  const danhSachMoHinh3D = [];

  for (const item of danhSach) {
    if (!item) continue;
    if (laMoHinh3D(item)) {
      danhSachMoHinh3D.push(item);
    } else {
      danhSachAnh2D.push(item);
    }
  }

  return { danhSachAnh2D, danhSachMoHinh3D };
}

export function layAnh2DChinh(sanPham) {
  if (!sanPham) {
    return "";
  }

  const { danhSachAnh2D } = tachMediaSanPham(sanPham.anhSanPhams || []);

  const anhChinh = danhSachAnh2D.find((anh) => anh.laAnhChinh);
  if (anhChinh?.duongDanAnh) {
    return anhChinh.duongDanAnh;
  }

  if (danhSachAnh2D[0]?.duongDanAnh) {
    return danhSachAnh2D[0].duongDanAnh;
  }

  if (sanPham.duongDanAnhChinh && !laMoHinh3D(sanPham.duongDanAnhChinh)) {
    return sanPham.duongDanAnhChinh;
  }

  return "";
}
