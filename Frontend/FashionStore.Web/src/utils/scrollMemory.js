const scrollPositions = new Map();
const productsSnapshots = new Map();

const SESSION_PREFIX = "fs_scroll_y:";

function readSessionY(key) {
  if (!key || typeof sessionStorage === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(`${SESSION_PREFIX}${key}`);
    if (raw === null) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
  } catch {
    return null;
  }
}

function writeSessionY(key, y) {
  if (!key || typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.setItem(`${SESSION_PREFIX}${key}`, String(y));
  } catch {
    // Ignore storage quota or private browsing denial
  }
}

export function saveScrollPosition(locationKey, routeKey, y) {
  const safeY = Math.max(0, Math.round(Number(y) || 0));

  if (locationKey) {
    scrollPositions.set(`loc:${locationKey}`, safeY);
    writeSessionY(`loc:${locationKey}`, safeY);
  }

  if (routeKey) {
    scrollPositions.set(`route:${routeKey}`, safeY);
    writeSessionY(`route:${routeKey}`, safeY);
  }
}

export function getSavedScrollPosition(locationKey, routeKey) {
  if (locationKey && scrollPositions.has(`loc:${locationKey}`)) {
    return scrollPositions.get(`loc:${locationKey}`);
  }

  const sessionLocY = readSessionY(locationKey ? `loc:${locationKey}` : "");
  if (sessionLocY !== null) {
    return sessionLocY;
  }

  if (routeKey && scrollPositions.has(`route:${routeKey}`)) {
    return scrollPositions.get(`route:${routeKey}`);
  }

  const sessionRouteY = readSessionY(routeKey ? `route:${routeKey}` : "");
  if (sessionRouteY !== null) {
    return sessionRouteY;
  }

  return null;
}

export function saveProductsSnapshot(routeKey, snapshot) {
  if (!routeKey || !snapshot) return;
  productsSnapshots.set(routeKey, snapshot);
}

export function getProductsSnapshot(routeKey) {
  if (!routeKey) return null;
  return productsSnapshots.get(routeKey) || null;
}
