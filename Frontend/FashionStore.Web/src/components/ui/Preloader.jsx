import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

let hasPlayedInSession = false;

export default function Preloader() {
  const [visible, setVisible] = useState(() => {
    if (hasPlayedInSession) return false;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return false;
    }
    return true;
  });

  const overlayRef = useRef(null);
  const countRef = useRef(null);

  useEffect(() => {
    if (!visible) return undefined;
    hasPlayedInSession = true;

    const overlay = overlayRef.current;
    const countEl = countRef.current;
    if (!overlay || !countEl) return undefined;

    const state = { val: 0, finished: false };

    const finish = () => {
      if (state.finished) return;
      state.finished = true;
      setVisible(false);
    };

    const fallbackTimer = window.setTimeout(finish, 2300);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: finish });
      tl.to(state, {
        val: 100,
        duration: 0.72,
        ease: "power2.out",
        onUpdate: () => {
          if (countEl) {
            countEl.textContent = String(Math.round(state.val)).padStart(2, "0");
          }
        },
      }).to(overlay, {
        yPercent: -100,
        duration: 0.85,
        ease: "expo.out",
      });
    }, overlayRef);

    return () => {
      window.clearTimeout(fallbackTimer);
      ctx.revert();
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#060F26] px-6 text-[#FAFAF8] select-none"
    >
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#FAFAF8]/65">
        FASHION STORE // SS26 ATELIER
      </p>
      <span
        ref={countRef}
        className="fs-offer-glow font-display mt-3 leading-[0.86] tabular-nums"
        style={{ fontSize: "clamp(5.2rem, 22vw, 18rem)", paddingTop: "0.06em" }}
      >
        00
      </span>
    </div>
  );
}
