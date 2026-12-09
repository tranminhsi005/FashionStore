import { LoaderCircle } from "lucide-react";

const buttonVariants = {
  primary:
    "bg-[#C94D14] text-white border border-[#C94D14] shadow-glow-flame hover:bg-[#A63D0D] hover:border-[#A63D0D]",
  accent:
    "bg-[#C94D14] text-white border border-[#C94D14] shadow-glow-flame hover:bg-[#A63D0D] hover:border-[#A63D0D]",
  cobalt:
    "bg-[#162A45] text-white border border-[#162A45] shadow-glow-cobalt hover:bg-[#0E1C30]",
  lime:
    "bg-[#C94D14] text-white border border-[#C94D14] shadow-subtle hover:bg-[#A63D0D]",
  secondary:
    "bg-surface-muted text-ink border border-line hover:bg-surface-subtle hover:border-line-strong",
  outline:
    "bg-surface text-[#162A45] border border-[#162A45]/35 hover:bg-[#C94D14] hover:text-white hover:border-[#C94D14]",
  ghost:
    "bg-transparent text-ink-secondary border border-transparent hover:bg-surface-muted hover:text-[#162A45]",
  danger:
    "bg-danger-bg text-danger border border-danger-border hover:bg-danger hover:text-white hover:border-danger",
};

const buttonSizes = {
  small: "h-9 px-3.5 text-xs",
  medium: "h-10.5 px-5 text-sm",
  large: "h-12 px-6 text-sm",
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
      className={`fs-tactile inline-flex items-center justify-center gap-2 rounded-control font-semibold tracking-[0.01em] disabled:cursor-not-allowed disabled:opacity-50 ${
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
