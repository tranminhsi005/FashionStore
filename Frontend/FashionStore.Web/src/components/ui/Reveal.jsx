import { motion, useReducedMotion } from "motion/react";

/**
 * 3D-aware scroll & mount reveal with both first (enter) and lasted (exit) states.
 */
export default function Reveal({
  children,
  className = "",
  delay = 0,
  y = 20,
  rotateX = 5,
  once = true,
  amount = 0.12,
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={
        reduceMotion
          ? { opacity: 0 }
          : { opacity: 0, y, rotateX, scale: 0.985 }
      }
      whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      exit={
        reduceMotion
          ? { opacity: 0 }
          : { opacity: 0, y: -10, rotateX: -3, scale: 0.985 }
      }
      viewport={{ once, amount }}
      transition={{
        duration: 0.48,
        ease: [0.22, 1, 0.36, 1],
        delay,
      }}
      style={{ transformPerspective: 1000 }}
    >
      {children}
    </motion.div>
  );
}
