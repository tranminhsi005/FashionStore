import { LoaderCircle } from "lucide-react";

const buttonVariants = {
  primary:
    "bg-ink text-white border border-ink hover:bg-primary-hover shadow-subtle",
  accent:
    "bg-accent text-white border border-accent hover:bg-accent-dark shadow-subtle",
  secondary:
    "bg-paper-dark text-ink border border-line hover:bg-surface-subtle hover:border-line-strong",
  outline:
    "bg-surface text-ink border border-line-strong hover:border-ink hover:bg-paper-dark",
  ghost:
    "bg-transparent text-ink-secondary border border-transparent hover:bg-paper-dark hover:text-ink",
  danger:
    "bg-danger-bg text-danger border border-danger-border hover:bg-danger hover:text-white hover:border-danger",
};

const buttonSizes = {
  small: "h-8 px-3 text-xs",
  medium: "h-10 px-4.5 text-sm",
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
      className={`inline-flex items-center justify-center gap-2 rounded-control font-medium tracking-[0.01em] transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${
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
