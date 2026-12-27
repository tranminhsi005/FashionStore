import axiosClient from "../api/axiosClient";

async function guiTinNhan(endpoint, { message, history, currentRoute }) {
  const response = await axiosClient.post(
    endpoint,
    { message, history, currentRoute },
    { timeout: 48000 },
  );
  return response.data?.data;
}

export function guiTinNhanStorefront(payload) {
  return guiTinNhan("/ai-agent/storefront/chat", payload);
}

export function guiTinNhanAdmin(payload) {
  return guiTinNhan("/ai-agent/admin/chat", payload);
}
