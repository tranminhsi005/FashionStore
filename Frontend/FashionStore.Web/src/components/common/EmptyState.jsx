export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = "",
}) {
  return (
    <div
      role="status"
      className={`surface-card flex flex-col items-center justify-center px-6 py-14 text-center ${className}`}
    >
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-line bg-paper-dark text-muted">
          <Icon size={22} strokeWidth={1.6} aria-hidden="true" />
        </div>
      )}
      <h3 className="font-display text-2xl font-semibold text-ink-strong">
        {title}
      </h3>
      {description && (
        <p className="mt-2 max-w-md text-sm text-muted">{description}</p>
      )}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
