import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
  trang,
  tongSoTrang,
  tongSoBanGhi,
  onChangeTrang,
  className = "",
}) {
  if (!tongSoTrang || tongSoTrang <= 1) return null;

  const canPrev = trang > 1;
  const canNext = trang < tongSoTrang;

  return (
    <nav
      aria-label="Phân trang"
      className={`flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-sm ${className}`}
    >
      <p className="text-xs text-muted tabular-nums">
        Trang <strong className="font-semibold text-ink">{trang}</strong> /{" "}
        <strong className="font-semibold text-ink">{tongSoTrang}</strong>
        {typeof tongSoBanGhi === "number" && (
          <span> · {tongSoBanGhi.toLocaleString("vi-VN")} mục</span>
        )}
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!canPrev}
          onClick={() => canPrev && onChangeTrang(trang - 1)}
          className="inline-flex h-9 items-center gap-1.5 rounded-control border border-line-strong bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-paper-dark disabled:opacity-40"
        >
          <ChevronLeft size={15} aria-hidden="true" />
          <span>Trước</span>
        </button>

        <button
          type="button"
          disabled={!canNext}
          onClick={() => canNext && onChangeTrang(trang + 1)}
          className="inline-flex h-9 items-center gap-1.5 rounded-control border border-line-strong bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-paper-dark disabled:opacity-40"
        >
          <span>Sau</span>
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
