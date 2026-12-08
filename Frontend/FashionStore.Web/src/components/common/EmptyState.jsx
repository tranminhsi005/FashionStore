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
      className={`bento-card fs-studio-grid flex flex-col items-center justify-center px-6 py-14 text-center ${className}`}
    >
      {Icon && (
        <div className="mb-4 flex h-13 w-13 items-center justify-center rounded-2xl border border-line bg-surface-muted text-ink shadow-subtle">
          <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
        </div>
      )}
      <h3 className="font-display text-2xl font-bold tracking-tight text-ink-strong">
        {title}
      </h3>
      {description && (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{description}</p>
      )}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
