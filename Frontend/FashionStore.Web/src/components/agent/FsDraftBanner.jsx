import { Sparkles, X } from "lucide-react";

export default function FsDraftBanner({ summary, onDismiss, className = "" }) {
  if (!summary) return null;

  return (
    <div
      role="status"
      className={`flex items-start justify-between gap-3 rounded-2xl border border-[#ff5b1a]/35 bg-[#fff7ed] px-4 py-3 text-xs text-[#0a1a3c] shadow-subtle ${className}`}
    >
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ff5b1a] text-white">
          <Sparkles size={13} aria-hidden="true" />
        </span>
        <div className="space-y-0.5 leading-relaxed">
          <p className="font-bold text-[#0a1a3c]">
            Bản nháp do FS điền sẵn — vui lòng kiểm tra lại và tự bấm nút xác nhận.
          </p>
          <p className="text-[#223254]">{summary}</p>
        </div>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Đóng thông báo bản nháp"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#0a1a3c]/60 transition-colors hover:bg-[#0a1a3c]/10 hover:text-[#0a1a3c]"
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
