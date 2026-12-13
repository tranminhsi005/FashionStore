import { useEffect } from "react";
import { X } from "lucide-react";

export default function GlassToast({ message, onClose, duration = 3200 }) {
  useEffect(() => {
    if (!message) return undefined;
    const timer = window.setTimeout(() => {
      onClose?.();
    }, duration);
    return () => window.clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fs-glass fs-modal-in fixed right-4 bottom-5 z-[95] flex max-w-sm items-center gap-3 rounded-pill px-4 py-3 text-xs font-semibold text-[#0A1A3C] shadow-elevated sm:right-6 sm:bottom-6"
    >
      <span
        className="h-2 w-2 shrink-0 rounded-full bg-[#FF5B1A]"
        aria-hidden="true"
      />
      <span className="leading-snug">{message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Đóng thông báo"
        className="ml-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#0A1A3C]/60 transition-colors hover:bg-[#0A1A3C]/8 hover:text-[#0A1A3C]"
      >
        <X size={13} aria-hidden="true" />
      </button>
    </div>
  );
}
