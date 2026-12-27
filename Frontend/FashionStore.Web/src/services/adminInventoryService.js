import axiosClient, { layDuLieuPhanHoi } from "../api/axiosClient";

export async function layDanhSachTonKhoAdmin(thamSo = {}) {
  const params = {
    trang: thamSo.trang || 1,
    kichThuocTrang: thamSo.kichThuocTrang || 20,
  };

  if (thamSo.tuKhoa && thamSo.tuKhoa.trim()) {
    params.tuKhoa = thamSo.tuKhoa.trim();
  }

  if (typeof thamSo.conHang === "boolean") {
    params.conHang = thamSo.conHang;
  }

  return layDuLieuPhanHoi(await axiosClient.get("/admin/kho", { params }));
}

export async function layChiTietTonKhoAdmin(bienTheId) {
  return layDuLieuPhanHoi(
    await axiosClient.get(`/admin/kho/bien-the/${bienTheId}`),
  );
}

export async function layLichSuTonKhoAdmin(bienTheId, thamSo = {}) {
  return layDuLieuPhanHoi(
    await axiosClient.get(`/admin/kho/bien-the/${bienTheId}/lich-su`, {
      params: {
        trang: thamSo.trang || 1,
        kichThuocTrang: thamSo.kichThuocTrang || 10,
      },
    }),
  );
}

export async function nhapKhoAdmin(bienTheId, thongTin) {
  return layDuLieuPhanHoi(
    await axiosClient.post(`/admin/kho/bien-the/${bienTheId}/nhap`, {
      soLuong: thongTin.soLuong,
      ghiChu: thongTin.ghiChu || null,
    }),
  );
}

export async function xuatKhoAdmin(bienTheId, thongTin) {
  return layDuLieuPhanHoi(
    await axiosClient.post(`/admin/kho/bien-the/${bienTheId}/xuat`, {
      soLuong: thongTin.soLuong,
      ghiChu: thongTin.ghiChu || null,
    }),
  );
}

export async function dieuChinhTonKhoAdmin(bienTheId, thongTin) {
  return layDuLieuPhanHoi(
    await axiosClient.put(`/admin/kho/bien-the/${bienTheId}/dieu-chinh`, {
      soLuongMoi: thongTin.soLuongMoi,
      ghiChu: thongTin.ghiChu,
    }),
  );
}
