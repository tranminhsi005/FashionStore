import { Minus, Plus } from "lucide-react";

const SIZE_STYLES = {
  sm: { btn: "h-8.5 w-8.5", icon: 14, input: "h-8.5 w-12" },
  md: { btn: "h-9.5 w-9.5", icon: 15, input: "h-9.5 w-14" },
};

export default function QuantityStepper({
  id,
  value,
  rawValue = value,
  max,
  onChange,
  size = "sm",
}) {
  const styles = SIZE_STYLES[size] || SIZE_STYLES.sm;
  const btnClass = `fs-tactile grid ${styles.btn} place-items-center rounded-full text-ink-secondary hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-35`;

  return (
    <div className="inline-flex items-center rounded-pill border border-line-strong bg-surface p-0.5">
      <button
        type="button"
        aria-label="Giảm số lượng"
        disabled={max <= 0 || Number(value || 1) <= 1}
        onClick={() => onChange((prev) => Math.max(1, Number(prev || 1) - 1))}
        className={btnClass}
      >
        <Minus size={styles.icon} aria-hidden="true" />
      </button>
      <input
        id={id}
        type="number"
        min="1"
        max={Math.max(1, max)}
        step="1"
        disabled={max <= 0}
        value={value}
        onChange={(event) => {
          const giaTri = event.target.value;
          if (giaTri === "") {
            onChange("");
            return;
          }
          const so = Number(giaTri);
          if (Number.isInteger(so) && so >= 1) {
            onChange(max > 0 ? Math.min(so, max) : 1);
          }
        }}
        onBlur={() => {
          if (rawValue === "" || Number(rawValue) < 1) {
            onChange(1);
          } else if (max > 0 && Number(rawValue) > max) {
            onChange(max);
          }
        }}
        className={`${styles.input} bg-transparent text-center font-mono text-sm font-bold text-ink outline-none tabular-nums disabled:opacity-40`}
      />
      <button
        type="button"
        aria-label="Tăng số lượng"
        disabled={max <= 0 || Number(value || 1) >= max}
        onClick={() => onChange((prev) => Math.min(max, Number(prev || 1) + 1))}
        className={btnClass}
      >
        <Plus size={styles.icon} aria-hidden="true" />
      </button>
    </div>
  );
}
