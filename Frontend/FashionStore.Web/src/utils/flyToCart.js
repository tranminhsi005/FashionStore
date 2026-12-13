import gsap from "gsap";

function findCartTarget() {
  if (typeof document === "undefined") return null;
  const targets = document.querySelectorAll(
    '[data-cart-target="true"], a[href="/gio-hang"]',
  );
  for (const el of targets) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return el;
    }
  }
  return null;
}

export function shakeCartTarget() {
  const cartEl = findCartTarget();
  if (!cartEl) return;

  const rm =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (rm) {
    gsap.fromTo(
      cartEl,
      { scale: 1.08 },
      { scale: 1, duration: 0.25, ease: "power2.out" },
    );
    return;
  }

  gsap
    .timeline({ overwrite: "auto" })
    .to(cartEl, { scale: 1.15, rotation: -10, duration: 0.1, ease: "power2.out" })
    .to(cartEl, { scale: 1.08, rotation: 10, duration: 0.1, ease: "power2.inOut" })
    .to(cartEl, { scale: 1.04, rotation: -7, duration: 0.1, ease: "power2.inOut" })
    .to(cartEl, { scale: 1.02, rotation: 5, duration: 0.09, ease: "power2.inOut" })
    .to(cartEl, { scale: 1, rotation: 0, duration: 0.22, ease: "elastic.out(1, 0.45)" });
}

export function triggerFlyToCart({
  imageUrl = "",
  sourceEl = null,
  sourceRect = null,
  label = "",
} = {}) {
  if (typeof document === "undefined" || typeof window === "undefined") return;

  const cartEl = findCartTarget();
  if (!cartEl) return;

  const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (rm) {
    shakeCartTarget();
    return;
  }

  const fromRect =
    sourceRect ||
    (sourceEl && typeof sourceEl.getBoundingClientRect === "function"
      ? sourceEl.getBoundingClientRect()
      : null);

  if (!fromRect || (fromRect.width === 0 && fromRect.height === 0)) {
    shakeCartTarget();
    return;
  }

  const cartRect = cartEl.getBoundingClientRect();
  const startW = Math.min(Math.max(fromRect.width, 52), 96);
  const startH = Math.min(Math.max(fromRect.height, 64), 116);
  const startX = fromRect.left + fromRect.width / 2 - startW / 2;
  const startY = fromRect.top + fromRect.height / 2 - startH / 2;

  const targetX = cartRect.left + cartRect.width / 2 - startW / 2;
  const targetY = cartRect.top + cartRect.height / 2 - startH / 2;

  const flyer = document.createElement("div");
  flyer.setAttribute("aria-hidden", "true");
  flyer.style.cssText = [
    "position:fixed",
    `left:${startX}px`,
    `top:${startY}px`,
    `width:${startW}px`,
    `height:${startH}px`,
    "z-index:99998",
    "pointer-events:none",
    "overflow:hidden",
    "border-radius:18px",
    "border:2px solid #FF5B1A",
    "background:#FFFFFF",
    "box-shadow:0 18px 36px rgba(10,26,60,0.28), 0 0 18px rgba(255,91,26,0.35)",
    "will-change:transform,opacity",
  ].join(";");

  if (imageUrl) {
    const img = document.createElement("img");
    img.src = imageUrl;
    img.alt = "";
    img.style.cssText =
      "width:100%;height:100%;object-fit:contain;display:block;background:#FFFFFF;padding:3px;";
    flyer.appendChild(img);
  } else {
    const badge = document.createElement("div");
    badge.textContent = (label || "FS").slice(0, 14).toUpperCase();
    badge.style.cssText = [
      "width:100%",
      "height:100%",
      "display:grid",
      "place-items:center",
      "padding:6px",
      "text-align:center",
      "font-family:Anton,Impact,sans-serif",
      "font-size:13px",
      "letter-spacing:0.04em",
      "color:#FAFAF8",
      "background:linear-gradient(145deg,#0A1A3C,#2E54B8)",
    ].join(";");
    flyer.appendChild(badge);
  }

  document.body.appendChild(flyer);

  const dx = targetX - startX;
  const dy = targetY - startY;
  const midX = dx * 0.42;
  const midY = Math.min(0, dy) - 70;

  const tl = gsap.timeline({
    onComplete: () => {
      if (flyer.parentNode) flyer.parentNode.removeChild(flyer);
      shakeCartTarget();
    },
  });

  tl.fromTo(
    flyer,
    { scale: 0.85, opacity: 0.96, rotation: 0 },
    {
      x: midX,
      y: midY,
      scale: 1.06,
      rotation: dx >= 0 ? -8 : 8,
      opacity: 1,
      duration: 0.28,
      ease: "power2.out",
    },
  ).to(flyer, {
    x: dx,
    y: dy,
    scale: 0.2,
    rotation: dx >= 0 ? 14 : -14,
    opacity: 0.25,
    duration: 0.44,
    ease: "power3.in",
  });
}
