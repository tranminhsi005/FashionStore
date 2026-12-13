import { LoaderCircle } from "lucide-react";

const buttonVariants = {
  primary:
    "bg-[#FF5B1A] text-[#FAFAF8] border border-[#FF5B1A] shadow-glow-flame hover:bg-[#E0480C] hover:border-[#E0480C]",
  accent:
    "bg-[#FF5B1A] text-[#FAFAF8] border border-[#FF5B1A] shadow-glow-flame hover:bg-[#E0480C] hover:border-[#E0480C]",
  cobalt:
    "bg-[#0A1A3C] text-[#FAFAF8] border border-[#0A1A3C] shadow-glow-cobalt hover:bg-[#060F26] hover:border-[#060F26]",
  lime:
    "bg-[#FF5B1A] text-[#FAFAF8] border border-[#FF5B1A] shadow-subtle hover:bg-[#E0480C]",
  secondary:
    "bg-surface-muted text-[#0A1A3C] border border-line hover:bg-surface-subtle hover:border-line-strong",
  outline:
    "bg-white/80 text-[#0A1A3C] border border-[#0A1A3C]/28 hover:bg-[#0A1A3C] hover:text-[#FAFAF8] hover:border-[#0A1A3C]",
  ghost:
    "bg-transparent text-ink-secondary border border-transparent hover:bg-surface-muted hover:text-[#0A1A3C]",
  danger:
    "bg-danger-bg text-danger border border-danger-border hover:bg-danger hover:text-white hover:border-danger",
};

const buttonSizes = {
  small: "h-9 px-4 text-xs",
  medium: "h-10.5 px-5 text-sm",
  large: "h-12 px-7 text-sm",
};

function Button({
  children,
  variant = "primary",
  size = "medium",
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`fs-tactile inline-flex items-center justify-center gap-2 rounded-pill font-semibold tracking-[0.01em] hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 ${
        buttonVariants[variant] || buttonVariants.primary
      } ${buttonSizes[size] || buttonSizes.medium} ${className}`}
      {...rest}
    >
      {loading && <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />}
      <span className="inline-flex items-center gap-2">{children}</span>
    </button>
  );
}

export default Button;
