const TONE_STYLES = {
  neutral: "border-line bg-surface-muted text-ink-secondary",
  success: "border-success-border bg-success-bg text-success",
  warning: "border-warning-border bg-warning-bg text-warning",
  danger: "border-danger-border bg-danger-bg text-danger",
  info: "border-info-border bg-info-bg text-info",
  accent: "border-[#C94D14]/25 bg-[#C94D14]/12 text-[#C94D14]",
  cobalt: "border-[#162A45] bg-[#162A45] text-white",
  lime: "border-[#C94D14] bg-[#C94D14] text-white",
  dark: "border-[#162A45] bg-[#162A45] text-[#F6F7DF]",
};

const DOT_STYLES = {
  neutral: "bg-muted-light",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
  accent: "bg-[#C94D14]",
  cobalt: "bg-[#F47C2C]",
  lime: "bg-white",
  dark: "bg-[#F47C2C]",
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
