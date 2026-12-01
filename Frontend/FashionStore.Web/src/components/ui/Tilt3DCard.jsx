import { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";

const SPRING_CONFIG = { stiffness: 260, damping: 24, mass: 0.7 };

/**
 * Interactive 3D perspective card with spring tilt and subtle warm specular glare.
 * Uses MotionValues so pointer movement never triggers React re-renders.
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
  const reduceMotion = useReducedMotion();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);
  const glareOpacity = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, SPRING_CONFIG);
  const rotateY = useSpring(rawRotateY, SPRING_CONFIG);
  const smoothGlareOpacity = useSpring(glareOpacity, {
    stiffness: 220,
    damping: 26,
  });

  const glareBackground = useMotionTemplate`radial-gradient(340px circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.65), rgba(148, 163, 184, 0.1) 42%, transparent 70%)`;

  function handlePointerMove(event) {
    if (reduceMotion || event.pointerType === "touch") return;
    const element = cardRef.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    rawRotateY.set((px - 0.5) * 2 * maxTilt);
    rawRotateX.set((0.5 - py) * 2 * maxTilt);
    glareX.set(px * 100);
    glareY.set(py * 100);
    glareOpacity.set(1);
  }

  function handlePointerLeave() {
    rawRotateX.set(0);
    rawRotateY.set(0);
    glareOpacity.set(0);
  }

  return (
    <div style={{ perspective: `${perspective}px` }} className="h-full">
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          reduceMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
        }
        className={`relative h-full will-change-transform ${className}`}
        {...rest}
      >
        {children}

        {glare && !reduceMotion && (
          <motion.div
            aria-hidden="true"
            style={{
              background: glareBackground,
              opacity: smoothGlareOpacity,
            }}
            className="pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
          />
        )}
      </motion.div>
    </div>
  );
}
