import { useEffect, useRef } from "react";

/**
 * Zero-dependency 3D perspective card using CSS custom properties and rAF.
 * Only activates on desktop pointer hover; skips touch and reduced-motion.
 */
export default function Tilt3DCard({
  children,
  className = "",
  maxTilt = 7,
  glare: _glare = false,
  perspective = 1000,
  ...rest
}) {
  const cardRef = useRef(null);
  const frameRef = useRef(null);
  const rectRef = useRef(null);

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  function handlePointerEnter() {
    rectRef.current = cardRef.current?.getBoundingClientRect() || null;
  }

  function handlePointerMove(event) {
    if (event.pointerType === "touch") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const element = cardRef.current;
    if (!element) return;

    const clientX = event.clientX;
    const clientY = event.clientY;

    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
    }

    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      const rect = rectRef.current || element.getBoundingClientRect();
      rectRef.current = rect;
      if (!rect.width || !rect.height) return;

      const px = (clientX - rect.left) / rect.width;
      const py = (clientY - rect.top) / rect.height;

      element.style.setProperty("--tilt-ry", `${((px - 0.5) * 2 * maxTilt).toFixed(2)}deg`);
      element.style.setProperty("--tilt-rx", `${((0.5 - py) * 2 * maxTilt).toFixed(2)}deg`);
    });
  }

  function handlePointerLeave() {
    rectRef.current = null;
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    const element = cardRef.current;
    if (!element) return;
    element.style.setProperty("--tilt-rx", "0deg");
    element.style.setProperty("--tilt-ry", "0deg");
  }

  return (
    <div style={{ perspective: `${perspective}px` }} className="h-full">
      <div
        ref={cardRef}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={`fs-tilt-card relative h-full ${className}`}
        {...rest}
      >
        {children}
      </div>
    </div>
  );
}
