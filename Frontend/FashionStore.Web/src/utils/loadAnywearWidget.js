const ANYWEAR_SRC =
  "https://anywear.decart.ai/widget/latest/anywear.js?domain=fashionstore-6aw.pages.dev";

let widgetScheduled = false;

/**
 * Lazily injects the Anywear virtual try-on widget only on first real user
 * interaction after page load, keeping initial load and LCP completely free of
 * third-party network & main-thread overhead.
 */
export function scheduleAnywearWidget() {
  if (
    widgetScheduled ||
    typeof window === "undefined" ||
    typeof document === "undefined"
  ) {
    return;
  }

  if (document.querySelector(`script[src^="https://anywear.decart.ai/"]`)) {
    widgetScheduled = true;
    return;
  }

  widgetScheduled = true;

  let loaded = false;
  const events = ["pointerdown", "keydown", "scroll", "touchstart"];

  function cleanup() {
    for (const evt of events) {
      window.removeEventListener(evt, injectScript);
    }
  }

  function injectScript() {
    if (loaded) return;
    loaded = true;
    cleanup();

    const script = document.createElement("script");
    script.src = ANYWEAR_SRC;
    script.async = true;
    script.fetchPriority = "low";
    document.body.appendChild(script);
  }

  function armTriggers() {
    for (const evt of events) {
      window.addEventListener(evt, injectScript, { once: true, passive: true });
    }
  }

  if (document.readyState === "complete") {
    armTriggers();
  } else {
    window.addEventListener("load", armTriggers, { once: true });
  }
}
