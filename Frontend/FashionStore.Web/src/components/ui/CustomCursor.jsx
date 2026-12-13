import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!isFinePointer || prefersReduced) return undefined;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return undefined;

    const moveDotX = gsap.quickTo(dot, "x", { duration: 0.08, ease: "power3.out" });
    const moveDotY = gsap.quickTo(dot, "y", { duration: 0.08, ease: "power3.out" });
    const moveRingX = gsap.quickTo(ring, "x", { duration: 0.24, ease: "power3.out" });
    const moveRingY = gsap.quickTo(ring, "y", { duration: 0.24, ease: "power3.out" });

    const state = {
      shown: false,
      activeMagnetic: null,
    };

    const resetMagnetic = (el) => {
      if (!el) return;
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.55,
        ease: "elastic.out(1, 0.48)",
        overwrite: "auto",
      });
    };

    const handleMove = (event) => {
      if (!state.shown) {
        state.shown = true;
        dot.style.opacity = "1";
        ring.style.opacity = "0.7";
      }

      moveDotX(event.clientX);
      moveDotY(event.clientY);
      moveRingX(event.clientX);
      moveRingY(event.clientY);

      const target = event.target;
      const interactive =
        target instanceof Element
          ? target.closest('a, button, [role="button"], .fs-arch, input')
          : null;

      gsap.to(ring, {
        scale: interactive ? 1.8 : 1,
        backgroundColor: interactive ? "rgba(255, 91, 26, 0.09)" : "transparent",
        duration: 0.22,
        ease: "power2.out",
        overwrite: "auto",
      });

      const magnetic =
        target instanceof Element
          ? target.closest('[data-magnetic="true"]')
          : null;

      if (state.activeMagnetic && state.activeMagnetic !== magnetic) {
        resetMagnetic(state.activeMagnetic);
      }

      if (magnetic) {
        state.activeMagnetic = magnetic;
        const rect = magnetic.getBoundingClientRect();
        const relX = (event.clientX - (rect.left + rect.width / 2)) * 0.22;
        const relY = (event.clientY - (rect.top + rect.height / 2)) * 0.22;
        gsap.to(magnetic, {
          x: gsap.utils.clamp(-10, 10, relX),
          y: gsap.utils.clamp(-8, 8, relY),
          duration: 0.25,
          ease: "power2.out",
          overwrite: "auto",
        });
      } else {
        state.activeMagnetic = null;
      }
    };

    const handleLeave = () => {
      state.shown = false;
      dot.style.opacity = "0";
      ring.style.opacity = "0";
      if (state.activeMagnetic) {
        resetMagnetic(state.activeMagnetic);
        state.activeMagnetic = null;
      }
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
      if (state.activeMagnetic) {
        resetMagnetic(state.activeMagnetic);
      }
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="fs-cursor-dot"
        style={{ opacity: 0 }}
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="fs-cursor-ring"
        style={{ opacity: 0 }}
      />
    </>
  );
}
