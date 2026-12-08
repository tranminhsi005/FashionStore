import { LoaderCircle } from "lucide-react";

const buttonVariants = {
  primary:
    "bg-surface-dark text-white border border-surface-dark hover:bg-primary-hover shadow-subtle",
  accent:
    "bg-accent text-white border border-accent hover:bg-accent-dark shadow-glow-flame",
  cobalt:
    "bg-cobalt text-white border border-cobalt hover:bg-cobalt-dark shadow-glow-cobalt",
  lime:
    "bg-lime text-ink border border-lime hover:bg-lime-strong shadow-subtle",
  secondary:
    "bg-surface-muted text-ink border border-line hover:bg-surface-subtle hover:border-line-strong",
  outline:
    "bg-surface text-ink border border-line-strong hover:border-ink hover:bg-surface-muted",
  ghost:
    "bg-transparent text-ink-secondary border border-transparent hover:bg-surface-muted hover:text-ink",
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
