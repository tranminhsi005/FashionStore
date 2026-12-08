import { lazy } from "react";

const CHUNK_RELOAD_STORAGE_KEY = "fs_chunk_reload_at";
const CHUNK_RELOAD_COOLDOWN_MS = 15_000;

export function isChunkLoadError(error) {
  if (!error) return false;
  const text = `${error.name || ""} ${error.message || ""}`.toLowerCase();
  return (
    text.includes("failed to fetch dynamically imported module") ||
    text.includes("importing a module script failed") ||
    text.includes("expected a javascript-or-wasm module script") ||
    text.includes("unable to preload css") ||
    text.includes("chunkloaderror")
  );
}

export function reloadOnceForStaleChunk() {
  if (typeof window === "undefined") return false;

  try {
    const now = Date.now();
    const lastAttempt = Number(
      window.sessionStorage.getItem(CHUNK_RELOAD_STORAGE_KEY) || 0,
    );

    if (now - lastAttempt < CHUNK_RELOAD_COOLDOWN_MS) {
      return false;
    }

    window.sessionStorage.setItem(CHUNK_RELOAD_STORAGE_KEY, String(now));
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

export function lazyWithRetry(importer) {
  return lazy(() =>
    importer().catch((error) => {
      if (isChunkLoadError(error) && reloadOnceForStaleChunk()) {
        return new Promise(() => {});
      }
      throw error;
    }),
  );
}
