import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";

export default function CustomCursor() {
  const curRef = useRef(null);
  const badgeRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const isFine = window.matchMedia("(pointer: fine)").matches;
    if (!isFine) return undefined;

    const cur = curRef.current;
    const badge = badgeRef.current;
    if (!cur || !badge) return undefined;

    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const docEl = document.documentElement;

    const spring = {
      tx: -100,
      ty: -100,
      fx: -100,
      fy: -100,
      vx: 0,
      vy: 0,
      lastTime: performance.now(),
      rafId: 0,
      shown: false,
      activeMagnetic: null,
    };

    const setShown = (visible) => {
      if (spring.shown === visible) return;
      spring.shown = visible;
      cur.classList.toggle("on", visible);
      badge.classList.toggle("on", visible);
      docEl.classList.toggle("hc", visible);
    };

    const tickSpring = (now) => {
      const dt = Math.min(0.033, Math.max(0, (now - spring.lastTime) / 1000));
      spring.lastTime = now;

      if (rm) {
        spring.fx = spring.tx;
        spring.fy = spring.ty;
        spring.vx = 0;
        spring.vy = 0;
      } else {
        spring.vx += (-500 * (spring.fx - spring.tx) - 50 * spring.vx) * dt;
        spring.vy += (-500 * (spring.fy - spring.ty) - 50 * spring.vy) * dt;
        spring.fx += spring.vx * dt;
        spring.fy += spring.vy * dt;
      }

      const settled =
        rm ||
        (Math.abs(spring.fx - spring.tx) < 0.25 &&
          Math.abs(spring.fy - spring.ty) < 0.25 &&
          Math.abs(spring.vx) < 0.5 &&
          Math.abs(spring.vy) < 0.5);

      if (settled) {
        spring.fx = spring.tx;
        spring.fy = spring.ty;
        spring.vx = 0;
        spring.vy = 0;
        badge.style.transform = `translate3d(${spring.fx}px, ${spring.fy}px, 0)`;
        spring.rafId = 0;
        return;
      }

      badge.style.transform = `translate3d(${spring.fx}px, ${spring.fy}px, 0)`;
      spring.rafId = requestAnimationFrame(tickSpring);
    };

    const scheduleTick = () => {
      if (!spring.rafId) {
        spring.lastTime = performance.now();
        spring.rafId = requestAnimationFrame(tickSpring);
      }
    };

    const resetMagnetic = (el) => {
      if (!el || rm) return;
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.8,
        ease: "elastic.out(1, 0.4)",
        overwrite: "auto",
      });
    };

    const handlePointerMove = (e) => {
      if (e.pointerType !== "mouse") return;

      cur.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      spring.tx = e.clientX + 16;
      spring.ty = e.clientY + 20;
      setShown(true);
      scheduleTick();

      if (rm) return;

      const target = e.target;
      const magnetic =
        target instanceof Element
          ? target.closest('[data-magnetic="true"]')
          : null;

      if (spring.activeMagnetic && spring.activeMagnetic !== magnetic) {
        resetMagnetic(spring.activeMagnetic);
      }

      if (magnetic) {
        spring.activeMagnetic = magnetic;
        const r = magnetic.getBoundingClientRect();
        gsap.to(magnetic, {
          x: (e.clientX - r.left - r.width / 2) * 0.35,
          y: (e.clientY - r.top - r.height / 2) * 0.35,
          duration: 0.4,
          overwrite: "auto",
        });
      } else {
        spring.activeMagnetic = null;
      }
    };

    const handleLeave = () => {
      setShown(false);
      if (spring.activeMagnetic) {
        resetMagnetic(spring.activeMagnetic);
        spring.activeMagnetic = null;
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    docEl.addEventListener("mouseleave", handleLeave);
    window.addEventListener("blur", handleLeave);

    return () => {
      cancelAnimationFrame(spring.rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      docEl.removeEventListener("mouseleave", handleLeave);
      window.removeEventListener("blur", handleLeave);
      docEl.classList.remove("hc");
      if (spring.activeMagnetic) {
        resetMagnetic(spring.activeMagnetic);
      }
    };
  }, []);

  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      <div ref={curRef} className="cur" aria-hidden="true">
        <i>
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path
              fill="currentColor"
              d="M1.8 4.4 7 36.2c.3 1.8 2.6 2.3 3.6.8l3.9-5.7c1.7-2.5 4.5-4.1 7.5-4.3l6.9-.5c1.8-.1 2.5-2.4 1.1-3.5L5 2.5c-1.4-1.1-3.5 0-3.3 1.9Z"
            />
          </svg>
        </i>
      </div>
      <div ref={badgeRef} className="cf2" aria-hidden="true">
        <i>Fashion Store</i>
      </div>
    </>,
    document.body,
  );
}
