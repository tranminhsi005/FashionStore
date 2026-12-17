/**
 * FS Fox Mascot — adapted from nilbuild/page-mascot (https://koboyo.com/page-mascot)
 * Copyright (c) 2026 Kamran Ahmed — MIT License (see /mascots/LICENSE-page-mascot.txt)
 */
import { useEffect, useRef, useState } from "react";

const DIRECTIONS = [
  "up-left",
  "up",
  "up-right",
  "left",
  "center",
  "right",
  "down-left",
  "down",
  "down-right",
];

const REACTIONS = [
  "blink",
  "heart",
  "sparkle",
  "surprised",
  "wink",
  "bashful",
  "sleepy",
  "dizzy",
  "delighted",
];

// Clockwise from the right, matching atan2 with y pointing down.
const CLOCKWISE = [
  "right",
  "down-right",
  "down",
  "down-left",
  "left",
  "up-left",
  "up",
  "up-right",
];

const SECTOR = (Math.PI * 2) / CLOCKWISE.length;
const HYSTERESIS = 0.12;
const DEAD_ZONE = 70;

const PAYOFFS = ["heart", "sparkle", "delighted"];
const BOOP_PAYOFF = 120;
const BOOP_END = 560;
const SQUASH_MS = 420;
const DIZZY_AFTER = 4;
const DIZZY_WINDOW = 1600;
const DIZZY_END = 1100;

const SQUASH = [
  { transform: "scale(1, 1)", easing: "ease-in" },
  { transform: "scale(1.10, 0.86)", offset: 0.18, easing: "ease-out" },
  { transform: "scale(0.95, 1.08)", offset: 0.45, easing: "ease-in-out" },
  { transform: "scale(1.03, 0.97)", offset: 0.72, easing: "ease-in-out" },
  { transform: "scale(1, 1)" },
];

const LAYER_STYLE = {
  position: "absolute",
  inset: 0,
  backgroundSize: "300% 300%",
  backgroundRepeat: "no-repeat",
};

function cellPosition(index) {
  const safeIndex = index >= 0 ? index : 0;
  return {
    backgroundPosition: `${(safeIndex % 3) * 50}% ${Math.floor(safeIndex / 3) * 50}%`,
  };
}

function wrapAngle(angle) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

function moodToReaction(mood) {
  switch (mood) {
    case "thinking":
      return "sparkle";
    case "happy":
      return "delighted";
    case "listening":
      return "surprised";
    default:
      return null;
  }
}

export default function FsFoxMascot({
  directions = "/mascots/fox-directions.webp",
  reactions = "/mascots/fox-reactions.webp",
  size = 76,
  mood = null,
  as = "button",
  label = "Cáo FS",
  className = "",
  onBoop,
}) {
  const rootRef = useRef(null);
  const squashRef = useRef(null);
  const timersRef = useRef([]);
  const boopsRef = useRef({ count: 0, at: 0 });

  const [direction, setDirection] = useState("center");
  const [manualReaction, setManualReaction] = useState(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return undefined;
    }

    const el = rootRef.current;
    if (!el) return undefined;

    const track = {
      sector: -1,
      pointer: null,
      cx: 0,
      cy: 0,
      hasCenter: false,
      rafId: 0,
    };

    const measureCenter = () => {
      const box = el.getBoundingClientRect();
      if (!box.width && !box.height) return;
      track.cx = box.left + box.width / 2;
      track.cy = box.top + box.height / 2;
      track.hasCenter = true;
    };

    const aim = () => {
      track.rafId = 0;
      if (!track.pointer) return;
      if (!track.hasCenter) {
        measureCenter();
      }
      if (!track.hasCenter) return;

      const dx = track.pointer.x - track.cx;
      const dy = track.pointer.y - track.cy;

      if (Math.hypot(dx, dy) < DEAD_ZONE) {
        if (track.sector !== -1) {
          track.sector = -1;
          setDirection("center");
        }
        return;
      }

      const angle = Math.atan2(dy, dx);
      if (
        track.sector !== -1 &&
        Math.abs(wrapAngle(angle - track.sector * SECTOR)) <
          SECTOR / 2 + HYSTERESIS
      ) {
        return;
      }

      track.sector =
        (Math.round(angle / SECTOR) + CLOCKWISE.length) % CLOCKWISE.length;
      setDirection(CLOCKWISE[track.sector]);
    };

    const onPointerMove = (event) => {
      track.pointer = { x: event.clientX, y: event.clientY };
      if (!track.rafId) {
        track.rafId = requestAnimationFrame(aim);
      }
    };

    measureCenter();
    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(measureCenter);
      resizeObserver.observe(el);
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", measureCenter, { passive: true });

    return () => {
      if (track.rafId) cancelAnimationFrame(track.rafId);
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", measureCenter);
    };
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach(window.clearTimeout);
    };
  }, []);

  function triggerBoop() {
    timersRef.current.forEach(window.clearTimeout);
    timersRef.current = [];

    const later = (ms, next) => {
      timersRef.current.push(
        window.setTimeout(() => setManualReaction(next), ms),
      );
    };

    const now = Date.now();
    const boops = boopsRef.current;
    boops.count = now - boops.at < DIZZY_WINDOW ? boops.count + 1 : 1;
    boops.at = now;

    if (boops.count >= DIZZY_AFTER) {
      boops.count = 0;
      setManualReaction("dizzy");
      later(DIZZY_END, null);
    } else {
      setManualReaction("blink");
      later(BOOP_PAYOFF, PAYOFFS[(boops.count - 1) % PAYOFFS.length]);
      later(BOOP_END, null);
    }

    onBoop?.();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    squashRef.current?.animate(SQUASH, {
      duration: SQUASH_MS,
      easing: "linear",
    });
  }

  const activeReaction = manualReaction ?? moodToReaction(mood);

  const spriteBody = (
    <span
      ref={squashRef}
      style={{
        position: "relative",
        display: "block",
        width: "100%",
        height: "100%",
        transformOrigin: "50% 78%",
      }}
    >
      <span
        style={{
          ...LAYER_STYLE,
          backgroundImage: `url(${directions})`,
          ...cellPosition(DIRECTIONS.indexOf(direction)),
          opacity: activeReaction ? 0 : 1,
        }}
      />
      <span
        style={{
          ...LAYER_STYLE,
          backgroundImage: `url(${reactions})`,
          ...cellPosition(REACTIONS.indexOf(activeReaction ?? "blink")),
          opacity: activeReaction ? 1 : 0,
        }}
      />
    </span>
  );

  const boxStyle = {
    position: "relative",
    display: "block",
    flexShrink: 0,
    width: size,
    height: size,
    padding: 0,
    border: 0,
    background: "transparent",
    userSelect: "none",
  };

  if (as === "span") {
    return (
      <span ref={rootRef} aria-hidden="true" className={className} style={boxStyle}>
        {spriteBody}
      </span>
    );
  }

  return (
    <button
      ref={rootRef}
      type="button"
      onClick={triggerBoop}
      aria-label={`Chạm vào ${label}`}
      title={`Chạm nhẹ ${label}`}
      className={className}
      style={{
        ...boxStyle,
        appearance: "none",
        cursor: "pointer",
      }}
    >
      {spriteBody}
    </button>
  );
}
