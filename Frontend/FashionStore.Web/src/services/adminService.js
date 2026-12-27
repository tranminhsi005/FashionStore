import axiosClient, { layDuLieuPhanHoi } from "../api/axiosClient";

// Hỗ trợ cả { success, data } và response trực tiếp.
function layDuLieu(response) {
  if (!response || response.status === 204) {
    return null;
  }
  return layDuLieuPhanHoi(response) ?? null;
}

export async function adminGet(endpoint, cauHinh = {}) {
  return layDuLieu(await axiosClient.get(endpoint, cauHinh));
}

export async function adminPost(endpoint, duLieu, cauHinh = {}) {
  return layDuLieu(await axiosClient.post(endpoint, duLieu, cauHinh));
}

export async function adminPut(endpoint, duLieu, cauHinh = {}) {
  return layDuLieu(await axiosClient.put(endpoint, duLieu, cauHinh));
}

export async function adminPatch(endpoint, duLieu, cauHinh = {}) {
  return layDuLieu(await axiosClient.patch(endpoint, duLieu, cauHinh));
}

export async function adminDelete(endpoint, cauHinh = {}) {
  return layDuLieu(await axiosClient.delete(endpoint, cauHinh));
}
