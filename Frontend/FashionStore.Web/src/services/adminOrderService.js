import axiosClient, { layDuLieuPhanHoi } from "../api/axiosClient";

export async function layDanhSachDonHangAdmin(thamSo = {}) {
  return layDuLieuPhanHoi(
    await axiosClient.get("/admin/don-hang", {
      params: {
        trang: thamSo.trang || 1,
        kichThuocTrang: thamSo.kichThuocTrang || 10,
        trangThai: thamSo.trangThai || undefined,
        tuKhoa: thamSo.tuKhoa?.trim() || undefined,
      },
    }),
  );
}

export async function layChiTietDonHangAdmin(id) {
  return layDuLieuPhanHoi(await axiosClient.get(`/admin/don-hang/${id}`));
}

export async function capNhatTrangThaiDonHangAdmin(id, thongTin) {
  return layDuLieuPhanHoi(
    await axiosClient.put(`/admin/don-hang/${id}/trang-thai`, {
      trangThaiMoi: thongTin.trangThaiMoi,
      ghiChu: thongTin.ghiChu || null,
    }),
  );
}

export async function capNhatVanChuyenAdmin(id, thongTin) {
  return layDuLieuPhanHoi(
    await axiosClient.put(`/admin/don-hang/${id}/van-chuyen`, {
      trangThaiMoi: thongTin.trangThaiMoi,
      donViVanChuyen: thongTin.donViVanChuyen || null,
      maVanDon: thongTin.maVanDon || null,
      ghiChu: thongTin.ghiChu || null,
    }),
  );
}

export async function adminHuyDonHang(id, lyDoHuy) {
  return layDuLieuPhanHoi(
    await axiosClient.put(`/admin/don-hang/${id}/huy`, { lyDoHuy }),
  );
}

export async function xacNhanDaGiaoCODAdmin(id, thongTin) {
  return layDuLieuPhanHoi(
    await axiosClient.put(`/admin/don-hang/${id}/xac-nhan-da-giao`, {
      daThuDuTien: thongTin.daThuDuTien,
      ghiChu: thongTin.ghiChu || null,
    }),
  );
}

export async function xacNhanChuyenKhoanAdmin(id, thongTin) {
  return layDuLieuPhanHoi(
    await axiosClient.put(`/admin/don-hang/${id}/xac-nhan-chuyen-khoan`, {
      daNhanDuTien: thongTin.daNhanDuTien,
      maGiaoDichNganHang: thongTin.maGiaoDichNganHang || null,
      ghiChu: thongTin.ghiChu || null,
    }),
  );
}
