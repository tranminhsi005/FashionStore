import { useEffect, useRef } from "react";

/**
 * Zero-dependency 3D perspective card using CSS custom properties and rAF.
 * Only activates on desktop pointer hover; skips touch and reduced-motion.
 */
export default function Tilt3DCard({
  children,
  className = "",
  maxTilt = 7,
  glare = true,
  perspective = 1000,
  ...rest
}) {
  const cardRef = useRef(null);
  const frameRef = useRef(null);

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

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
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const px = (clientX - rect.left) / rect.width;
      const py = (clientY - rect.top) / rect.height;

      element.style.setProperty("--tilt-ry", `${((px - 0.5) * 2 * maxTilt).toFixed(2)}deg`);
      element.style.setProperty("--tilt-rx", `${((0.5 - py) * 2 * maxTilt).toFixed(2)}deg`);
      if (glare) {
        element.style.setProperty("--glare-x", `${(px * 100).toFixed(1)}%`);
        element.style.setProperty("--glare-y", `${(py * 100).toFixed(1)}%`);
        element.style.setProperty("--glare-o", "1");
      }
    });
  }

  function handlePointerLeave() {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    const element = cardRef.current;
    if (!element) return;
    element.style.setProperty("--tilt-rx", "0deg");
    element.style.setProperty("--tilt-ry", "0deg");
    if (glare) {
      element.style.setProperty("--glare-o", "0");
    }
  }

  return (
    <div style={{ perspective: `${perspective}px` }} className="h-full">
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ transformStyle: "preserve-3d" }}
        className={`fs-tilt-card relative h-full ${className}`}
        {...rest}
      >
        {children}

        {glare && (
          <div
            aria-hidden="true"
            className="fs-tilt-glare pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
          />
        )}
      </div>
    </div>
  );
}
