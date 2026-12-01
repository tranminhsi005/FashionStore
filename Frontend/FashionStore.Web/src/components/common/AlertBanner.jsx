import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from "lucide-react";

const VARIANT_CONFIG = {
  error: {
    container: "border-danger-border bg-danger-bg text-danger",
    Icon: AlertCircle,
    role: "alert",
  },
  success: {
    container: "border-success-border bg-success-bg text-success",
    Icon: CheckCircle2,
    role: "status",
  },
  warning: {
    container: "border-warning-border bg-warning-bg text-warning",
    Icon: AlertTriangle,
    role: "status",
  },
  info: {
    container: "border-info-border bg-info-bg text-info",
    Icon: Info,
    role: "status",
  },
};

export default function AlertBanner({
  variant = "error",
  message,
  onClose,
  className = "",
}) {
  const reduceMotion = useReducedMotion();
  const { container, Icon, role } = VARIANT_CONFIG[variant] || VARIANT_CONFIG.error;

  return (
    <AnimatePresence initial={true}>
      {message && (
        <motion.div
          key={`${variant}-${message}`}
          role={role}
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.985 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className={`flex items-start justify-between gap-3 rounded-control border px-4 py-3 text-sm ${container} ${className}`}
        >
          <div className="flex min-w-0 items-start gap-2.5">
            <Icon size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p className="leading-relaxed">{message}</p>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng thông báo"
              className="shrink-0 rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
