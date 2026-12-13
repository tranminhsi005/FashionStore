import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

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
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };

    const fallbackTimer = window.setTimeout(finish, 4000);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: finish });
      tl.to(state, {
        val: 100,
        duration: 1.15,
        ease: "power2.inOut",
        onUpdate: () => {
          if (countEl) {
            countEl.textContent = String(Math.round(state.val));
          }
        },
      }).to(
        overlay,
        {
          yPercent: -100,
          duration: 0.95,
          ease: "expo.inOut",
        },
        "+=0.12",
      );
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
      className="fixed inset-0 z-[200] grid place-items-center bg-[#060F26] text-[#FF5B1A] select-none"
    >
      <span
        ref={countRef}
        className="font-display leading-none tabular-nums"
        style={{
          fontSize: "28vw",
          textShadow: "0 0 60px rgba(255, 91, 26, 0.5)",
        }}
      >
        0
      </span>
    </div>
  );
}
