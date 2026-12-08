import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

const sizes = {
  small: "max-w-sm",
  medium: "max-w-lg",
  large: "max-w-2xl",
};

function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  size = "medium",
}) {
  const titleId = useId();
  const descriptionId = useId();
  const closeButtonRef = useRef(null);
  const previousActiveRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    previousActiveRef.current = document.activeElement;
    const frameId = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(frameId);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      if (previousActiveRef.current instanceof HTMLElement) {
        previousActiveRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      className="fs-fade-in fixed inset-0 z-[9999] flex items-center justify-center bg-[#0A0A0A]/55 p-4 backdrop-blur-xs"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className={`fs-modal-in w-full ${sizes[size] || sizes.medium} flex max-h-[90vh] flex-col overflow-hidden rounded-dialog border border-line bg-surface text-ink shadow-dialog`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4.5">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="font-display text-xl font-bold tracking-tight text-ink-strong sm:text-2xl"
            >
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-1 text-sm text-muted">
                {description}
              </p>
            )}
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="fs-tactile inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-muted text-muted hover:bg-surface-subtle hover:text-[#162A45]"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5">{children}</div>

        {footer && (
          <div className="flex flex-wrap justify-end gap-2.5 border-t border-line bg-surface-muted/80 px-6 py-3.5">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

export default Modal;
