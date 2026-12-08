import { useId } from "react";

function Input({
  label,
  id,
  type = "text",
  placeholder = "",
  error = "",
  hint = "",
  className = "",
  required = false,
  ...rest
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const messageId = `${inputId}-message`;

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-bold tracking-wide text-ink-secondary"
        >
          {label}
          {required && (
            <span className="ml-0.5 text-danger" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <input
        id={inputId}
        type={type}
        placeholder={placeholder}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? messageId : undefined}
        className={`field-control ${
          error ? "!border-danger focus:!shadow-[0_0_0_3.5px_rgba(220,38,38,0.12)]" : ""
        }`}
        {...rest}
      />
      {error && (
        <p id={messageId} role="alert" className="mt-1.5 text-xs font-semibold text-danger">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={messageId} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export default Input;
