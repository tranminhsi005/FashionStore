const SESSION_HINT_KEY = "fs_has_session";

let accessToken = null;

let xuLyHetPhien = null;

// Kiểm tra gợi ý phiên đăng nhập trước đó (tránh gọi refresh 401 cho khách vãng lai)
export function coGoiYPhien() {
  try {
    return typeof window !== "undefined" &&
      window.localStorage.getItem(SESSION_HINT_KEY) === "1";
  } catch {
    return false;
  }
}

export function datGoiYPhien() {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(SESSION_HINT_KEY, "1");
    }
  } catch {
    // Ignore storage errors
  }
}

export function xoaGoiYPhien() {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(SESSION_HINT_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

// Lấy access token
export function layAccessToken() {
  return accessToken;
}

// Lưu access token
export function datAccessToken(token) {
  accessToken = token;
}

// Xóa access token
export function xoaAccessToken() {
  accessToken = null;
}

// Kiểm tra đã có access token hay chưa
export function coAccessToken() {
  return accessToken !== null;
}

// Đăng ký hàm xử lý khi phiên hết hạn
export function datXuLyHetPhien(callback) {
  xuLyHetPhien = callback;

  return function huyDangKy() {
    if (xuLyHetPhien === callback) {
      xuLyHetPhien = null;
    }
  };
}

// Thông báo phiên đăng nhập hết hạn
export function thongBaoHetPhien() {
  if (typeof xuLyHetPhien === "function") {
    xuLyHetPhien();
  }
}
