import { cloneElement } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLocation, useOutlet } from "react-router-dom";

/**
 * 3D Editorial route transition with true entry (first) and exit (lasted) animations.
 * Uses useOutlet() so the exiting route stays frozen while animating out.
 */
export default function PageMotion({ children }) {
  const location = useLocation();
  const outlet = useOutlet();
  const reduceMotion = useReducedMotion();

  const content = children ?? (outlet ? cloneElement(outlet, { key: location.pathname }) : null);

  return (
    <div style={{ perspective: "1200px" }}>
      <AnimatePresence mode="wait" initial={true}>
        <motion.div
          key={location.pathname}
          initial={
            reduceMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 18, rotateX: 3, scale: 0.99 }
          }
          animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
          exit={
            reduceMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -12, rotateX: -2, scale: 0.99 }
          }
          transition={{
            duration: 0.34,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ transformOrigin: "center top" }}
        >
          {content}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
