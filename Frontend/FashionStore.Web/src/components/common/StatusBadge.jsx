const TONE_STYLES = {
  neutral: "border-line bg-paper-dark text-ink-secondary",
  success: "border-success-border bg-success-bg text-success",
  warning: "border-warning-border bg-warning-bg text-warning",
  danger: "border-danger-border bg-danger-bg text-danger",
  info: "border-info-border bg-info-bg text-info",
  accent: "border-accent/25 bg-accent-soft/60 text-accent-dark",
};

const DOT_STYLES = {
  neutral: "bg-muted-light",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
  accent: "bg-accent",
};

export default function StatusBadge({
  label,
  tone = "neutral",
  showDot = true,
  className = "",
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${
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
