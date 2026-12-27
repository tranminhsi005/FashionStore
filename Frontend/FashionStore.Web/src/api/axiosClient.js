import axios from "axios";
import {
  layAccessToken,
  datAccessToken,
  xoaAccessToken,
  thongBaoHetPhien,
} from "./tokenStore";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const CAU_HINH_AXIOS = {
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
};

const CAC_URL_XAC_THUC = [
  "/auth/dang-nhap",
  "/auth/dang-ky",
  "/auth/lam-moi-token",
  "/auth/dang-xuat",
];

// Axios dùng cho API thông thường
const axiosClient = axios.create(CAU_HINH_AXIOS);

// Axios riêng để gọi refresh token
const refreshClient = axios.create(CAU_HINH_AXIOS);

// Tránh nhiều request refresh chạy đồng thời
let refreshPromise = null;

export function layDuLieuPhanHoi(response) {
  return response.data?.data ?? response.data;
}

export function lamMoiAccessToken() {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post("/auth/lam-moi-token", null, {
        headers: { "X-Auth-Action": "1" },
      })
      .then((response) => {
        const token = response.data?.data?.accessToken;
        if (!token) {
          throw new Error("Backend không trả về access token mới.");
        }
        datAccessToken(token);
        return token;
      })
      .catch((error) => {
        xoaAccessToken();
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

axiosClient.interceptors.request.use(
  (config) => {
    const token = layAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      CAC_URL_XAC_THUC.some((url) => originalRequest.url?.includes(url)) ||
      !layAccessToken()
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const newToken = await lamMoiAccessToken();
      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${newToken}`;
      return axiosClient(originalRequest);
    } catch (refreshError) {
      xoaAccessToken();
      thongBaoHetPhien();
      return Promise.reject(refreshError);
    }
  },
);

export default axiosClient;
