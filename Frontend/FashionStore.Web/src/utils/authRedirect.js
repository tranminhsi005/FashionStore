import { getSavedScrollPosition, saveScrollPosition } from "./scrollMemory";

export const AUTH_RETURN_KEY = "fs_auth_return_target_v1";
export const AUTH_RETURN_TTL_MS = 30 * 60 * 1000;
export const AUTH_ROUTE_PREFIXES = ["/dang-nhap", "/dang-ky", "/quen-mat-khau"];

export function laDuongDanAuth(pathname) {
  if (typeof pathname !== "string" || !pathname) return false;
  return AUTH_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function normalizeScrollY(value) {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.round(parsed);
}

function docDuLieuSession() {
  if (typeof sessionStorage === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(AUTH_RETURN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    if (
      typeof parsed.savedAt === "number" &&
      Date.now() - parsed.savedAt > AUTH_RETURN_TTL_MS
    ) {
      sessionStorage.removeItem(AUTH_RETURN_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function chuanHoaDichQuayLai(from) {
  if (!from) return null;

  let pathname = "";
  let search = "";
  let hash = "";

  if (typeof from === "string") {
    const trimmed = from.trim();
    if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;
    try {
      const parsed = new URL(trimmed, "http://localhost");
      pathname = parsed.pathname || "/";
      search = parsed.search || "";
      hash = parsed.hash || "";
    } catch {
      return null;
    }
  } else if (typeof from === "object") {
    pathname = typeof from.pathname === "string" ? from.pathname.trim() : "";
    search = typeof from.search === "string" ? from.search : "";
    hash = typeof from.hash === "string" ? from.hash : "";
    if (!pathname.startsWith("/") || pathname.startsWith("//")) return null;
  } else {
    return null;
  }

  if (laDuongDanAuth(pathname)) return null;

  const routeKey = `${pathname}${search}`;
  return {
    pathname,
    search,
    hash,
    routeKey,
    url: `${routeKey}${hash}`,
  };
}

export function taoStateDangNhap(location) {
  const dich = chuanHoaDichQuayLai(location);
  if (!dich) return undefined;
  return {
    from: {
      pathname: dich.pathname,
      search: dich.search,
      hash: dich.hash,
    },
  };
}

export function luuViTriTruocDangNhap(location, scrollY) {
  const dich = chuanHoaDichQuayLai(location);
  if (!dich) return {};

  const fallbackY = typeof window !== "undefined" ? window.scrollY : 0;
  const safeScrollY = Math.max(
    0,
    Math.round(Number(scrollY ?? fallbackY) || 0),
  );

  saveScrollPosition(location?.key, dich.routeKey, safeScrollY);

  const from = {
    pathname: dich.pathname,
    search: dich.search,
    hash: dich.hash,
  };

  if (typeof sessionStorage !== "undefined") {
    try {
      sessionStorage.setItem(
        AUTH_RETURN_KEY,
        JSON.stringify({
          from,
          scrollY: safeScrollY,
          savedAt: Date.now(),
        }),
      );
    } catch {
      // Ignore storage quota or private browsing denial
    }
  }

  return {
    from,
    restoreScrollY: safeScrollY,
  };
}

export function docDichQuayLaiSauDangNhap(locationState) {
  const fromState = chuanHoaDichQuayLai(locationState?.from);
  const stored = docDuLieuSession();
  const fromSession = chuanHoaDichQuayLai(stored?.from);

  const dich = fromState || fromSession;
  if (!dich) {
    return { to: "/", state: undefined };
  }

  let scrollY = normalizeScrollY(locationState?.restoreScrollY);
  if (
    scrollY === null &&
    fromSession &&
    fromSession.routeKey === dich.routeKey
  ) {
    scrollY = normalizeScrollY(stored?.scrollY);
  }
  if (scrollY === null) {
    scrollY = normalizeScrollY(getSavedScrollPosition(null, dich.routeKey));
  }

  return {
    to: dich.url,
    state:
      scrollY !== null
        ? { restoreScroll: true, restoreScrollY: scrollY }
        : undefined,
  };
}

export function xoaDichQuayLaiSauDangNhap() {
  if (typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.removeItem(AUTH_RETURN_KEY);
  } catch {
    // Ignore storage denial
  }
}
