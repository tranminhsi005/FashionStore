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
  if (!message) {
    return null;
  }

  const { container, Icon, role } = VARIANT_CONFIG[variant] || VARIANT_CONFIG.error;

  return (
    <div
      role={role}
      className={`fs-fade-in flex items-start justify-between gap-3 rounded-control border px-4 py-3 text-sm ${container} ${className}`}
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
    </div>
  );
}
