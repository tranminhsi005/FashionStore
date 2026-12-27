export const LAUNCHER_POS_KEY = "fs_chat_launcher_pos_v1";
export const LAUNCHER_MARGIN = 12;
export const DEFAULT_LAUNCHER_SIZE = { width: 116, height: 104 };

function clampNumber(value, min, max) {
  if (!Number.isFinite(value)) return min;
  if (max < min) return min;
  return Math.min(max, Math.max(min, value));
}

function getBounds(viewport, size, margin = LAUNCHER_MARGIN) {
  const vw = Math.max(0, Number(viewport?.width) || 0);
  const vh = Math.max(0, Number(viewport?.height) || 0);
  const w = Math.max(1, Number(size?.width) || DEFAULT_LAUNCHER_SIZE.width);
  const h = Math.max(1, Number(size?.height) || DEFAULT_LAUNCHER_SIZE.height);

  return {
    minX: margin,
    maxX: Math.max(margin, vw - w - margin),
    minY: margin,
    maxY: Math.max(margin, vh - h - margin),
  };
}

export function clampLauncherPos(
  pos,
  viewport,
  size = DEFAULT_LAUNCHER_SIZE,
  margin = LAUNCHER_MARGIN,
) {
  const { minX, maxX, minY, maxY } = getBounds(viewport, size, margin);
  return {
    x: Math.round(clampNumber(Number(pos?.x), minX, maxX)),
    y: Math.round(clampNumber(Number(pos?.y), minY, maxY)),
  };
}

export function computeLauncherRatios(
  pos,
  viewport,
  size = DEFAULT_LAUNCHER_SIZE,
  margin = LAUNCHER_MARGIN,
) {
  const { minX, maxX, minY, maxY } = getBounds(viewport, size, margin);
  const spanX = maxX - minX;
  const spanY = maxY - minY;
  return {
    xRatio: spanX > 0 ? clampNumber((Number(pos?.x) - minX) / spanX, 0, 1) : 1,
    yRatio: spanY > 0 ? clampNumber((Number(pos?.y) - minY) / spanY, 0, 1) : 1,
  };
}

export function resolveLauncherPosFromRatios(
  ratios,
  viewport,
  size = DEFAULT_LAUNCHER_SIZE,
  margin = LAUNCHER_MARGIN,
) {
  const { minX, maxX, minY, maxY } = getBounds(viewport, size, margin);
  const xRatio = clampNumber(Number(ratios?.xRatio), 0, 1);
  const yRatio = clampNumber(Number(ratios?.yRatio), 0, 1);
  return {
    x: Math.round(minX + (maxX - minX) * xRatio),
    y: Math.round(minY + (maxY - minY) * yRatio),
  };
}

export function loadLauncherPos(
  viewport,
  size = DEFAULT_LAUNCHER_SIZE,
  storage = typeof window !== "undefined" ? window.localStorage : null,
) {
  if (!storage) return null;
  try {
    const raw = storage.getItem(LAUNCHER_POS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== "object" ||
      !Number.isFinite(Number(parsed.xRatio)) ||
      !Number.isFinite(Number(parsed.yRatio))
    ) {
      return null;
    }
    const xRatio = clampNumber(Number(parsed.xRatio), 0, 1);
    const yRatio = clampNumber(Number(parsed.yRatio), 0, 1);
    const pos = resolveLauncherPosFromRatios({ xRatio, yRatio }, viewport, size);
    return { ...pos, xRatio, yRatio };
  } catch {
    return null;
  }
}

export function saveLauncherPos(
  pos,
  viewport,
  size = DEFAULT_LAUNCHER_SIZE,
  storage = typeof window !== "undefined" ? window.localStorage : null,
) {
  const clamped = clampLauncherPos(pos, viewport, size);
  const ratios = computeLauncherRatios(clamped, viewport, size);
  if (storage) {
    try {
      storage.setItem(LAUNCHER_POS_KEY, JSON.stringify(ratios));
    } catch {
      // Ignore storage quota or private browsing denial
    }
  }
  return { ...clamped, ...ratios };
}
