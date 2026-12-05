const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
  /\/+$/,
  "",
);

const LOOKUP_TTL_MS = 5 * 60 * 1000;
const lookupCache = new Map();

async function fetchPublicJson(path, params) {
  const url = new URL(`${API_BASE_URL}${path}`);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const signal =
    typeof AbortSignal !== "undefined" &&
    typeof AbortSignal.timeout === "function"
      ? AbortSignal.timeout(15000)
      : undefined;

  const response = await fetch(url.toString(), { signal });
  const contentType = response.headers.get("content-type") || "";
  const body = contentType.includes("application/json")
    ? await response.json().catch(() => null)
    : await response.text().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      (body && typeof body === "object" && (body.message || body.detail)) ||
        `HTTP ${response.status}`,
    );
    error.response = { status: response.status, data: body };
    throw error;
  }

  return body?.data;
}

function layTuCacheHoacTai(key, loader) {
  const now = Date.now();
  const cached = lookupCache.get(key);

  if (cached?.data !== undefined && now - cached.ts < LOOKUP_TTL_MS) {
    return Promise.resolve(cached.data);
  }

  if (cached?.promise) {
    return cached.promise;
  }

  const promise = loader()
    .then((data) => {
      lookupCache.set(key, { data, ts: Date.now() });
      return data;
    })
    .catch((err) => {
      lookupCache.delete(key);
      throw err;
    });

  lookupCache.set(key, { promise, ts: now });
  return promise;
}

async function layTuPrefetch(expectedKey) {
  if (typeof window === "undefined") return null;
  const pref = window.__FS_PREFETCH__;
  if (!pref || pref.key !== expectedKey) return null;

  window.__FS_PREFETCH__ = null;
  try {
    return await pref.promise;
  } catch {
    return null;
  }
}

function laTruyVanDanhSachMacDinh(params) {
  const keys = Object.keys(params || {}).filter(
    (k) => params[k] !== undefined && params[k] !== "",
  );
  return (
    keys.length === 3 &&
    params.trang === 1 &&
    params.kichThuocTrang === 12 &&
    params.sapXep === "moi-nhat"
  );
}

// =============================================
// DANH SÁCH SẢN PHẨM
// =============================================

export async function layDanhSachSanPham(params = {}) {
  if (laTruyVanDanhSachMacDinh(params)) {
    const prefetched = await layTuPrefetch("list:default");
    if (prefetched) {
      return prefetched;
    }
  }

  return fetchPublicJson("/san-pham", params);
}

// =============================================
// SẢN PHẨM NỔI BẬT
// =============================================

export async function laySanPhamNoiBat(soLuong = 8) {
  return fetchPublicJson("/san-pham/noi-bat", { soLuong });
}

// =============================================
// SẢN PHẨM MỚI NHẤT
// =============================================

export async function laySanPhamMoiNhat(soLuong = 8) {
  return fetchPublicJson("/san-pham/moi-nhat", { soLuong });
}

// =============================================
// CHI TIẾT SẢN PHẨM THEO SLUG
// =============================================

export async function layChiTietSanPham(slug) {
  const prefetched = await layTuPrefetch(`detail:${slug}`);
  if (prefetched) {
    return prefetched;
  }

  return fetchPublicJson(`/san-pham/${encodeURIComponent(slug)}`);
}

// =============================================
// DANH SÁCH DANH MỤC
// =============================================

export function layDanhSachDanhMuc() {
  return layTuCacheHoacTai("danh-muc", () => fetchPublicJson("/danh-muc"));
}

// =============================================
// DANH SÁCH THƯƠNG HIỆU
// =============================================

export function layDanhSachThuongHieu() {
  return layTuCacheHoacTai("thuong-hieu", () =>
    fetchPublicJson("/thuong-hieu"),
  );
}

// =============================================
// DANH SÁCH KÍCH CỠ
// =============================================

export function layDanhSachKichCo() {
  return layTuCacheHoacTai("kich-co", () => fetchPublicJson("/kich-co"));
}

// =============================================
// DANH SÁCH MÀU SẮC
// =============================================

export function layDanhSachMauSac() {
  return layTuCacheHoacTai("mau-sac", () => fetchPublicJson("/mau-sac"));
}
