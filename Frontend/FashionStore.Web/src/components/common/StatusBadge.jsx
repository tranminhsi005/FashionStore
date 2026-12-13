const TONE_STYLES = {
  neutral: "border-line bg-surface-muted text-ink-secondary",
  success: "border-success-border bg-success-bg text-success",
  warning: "border-warning-border bg-warning-bg text-warning",
  danger: "border-danger-border bg-danger-bg text-danger",
  info: "border-info-border bg-info-bg text-info",
  accent: "border-[#FF5B1A]/25 bg-[#FF5B1A]/12 text-[#FF5B1A]",
  cobalt: "border-[#0A1A3C] bg-[#0A1A3C] text-[#FAFAF8]",
  lime: "border-[#FF5B1A] bg-[#FF5B1A] text-[#FAFAF8]",
  dark: "border-[#0A1A3C] bg-[#060F26] text-[#FAFAF8]",
};

const DOT_STYLES = {
  neutral: "bg-muted-light",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
  accent: "bg-[#FF5B1A]",
  cobalt: "bg-[#FF5B1A]",
  lime: "bg-white",
  dark: "bg-[#FF5B1A]",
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
