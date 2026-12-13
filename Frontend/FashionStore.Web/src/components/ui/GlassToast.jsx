import { useEffect } from "react";

export default function GlassToast({ message, onClose, duration = 2200 }) {
  useEffect(() => {
    if (!message) return undefined;
    const timer = window.setTimeout(() => {
      onClose?.();
    }, duration);
    return () => window.clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  return (
    <div role="status" aria-live="polite" className="fs-toast fs-modal-in">
      {message}
    </div>
  );
}
