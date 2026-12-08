const TONE_STYLES = {
  neutral: "border-line bg-surface-muted text-ink-secondary",
  success: "border-success-border bg-success-bg text-success",
  warning: "border-warning-border bg-warning-bg text-warning",
  danger: "border-danger-border bg-danger-bg text-danger",
  info: "border-info-border bg-info-bg text-info",
  accent: "border-accent/25 bg-accent-soft text-accent",
  cobalt: "border-cobalt/25 bg-cobalt-soft text-cobalt",
  lime: "border-ink/15 bg-lime text-ink",
  dark: "border-surface-dark bg-surface-dark text-white",
};

const DOT_STYLES = {
  neutral: "bg-muted-light",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
  accent: "bg-accent",
  cobalt: "bg-cobalt",
  lime: "bg-ink",
  dark: "bg-lime",
};

export default function StatusBadge({
  label,
  tone = "neutral",
  showDot = true,
  className = "",
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-pill border px-2.5 py-0.5 text-xs font-semibold ${
        TONE_STYLES[tone] || TONE_STYLES.neutral
      } ${className}`}
    >
      {showDot && (
        <span
          className={`h-1.5 w-1.5 shrink-0 rounded-full ${
            DOT_STYLES[tone] || DOT_STYLES.neutral
          }`}
          aria-hidden="true"
        />
      )}
      <span>{label}</span>
    </span>
  );
}
