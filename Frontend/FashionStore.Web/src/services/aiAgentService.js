import axiosClient from "../api/axiosClient";

export async function guiTinNhanStorefront({ message, history, currentRoute }) {
  const response = await axiosClient.post(
    "/ai-agent/storefront/chat",
    {
      message,
      history,
      currentRoute,
    },
    { timeout: 48000 },
  );

  return response.data?.data;
}

export async function guiTinNhanAdmin({ message, history, currentRoute }) {
  const response = await axiosClient.post(
    "/ai-agent/admin/chat",
    {
      message,
      history,
      currentRoute,
    },
    { timeout: 48000 },
  );

  return response.data?.data;
}
