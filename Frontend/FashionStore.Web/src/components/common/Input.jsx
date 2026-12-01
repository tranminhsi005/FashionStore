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
          className="mb-1.5 block text-xs font-semibold tracking-wide text-ink-secondary"
        >
          {label}
          {required && <span className="ml-0.5 text-danger" aria-hidden="true">*</span>}
        </label>
      )}
      <input
        id={inputId}
        type={type}
        placeholder={placeholder}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? messageId : undefined}
        className={`field-control ${error ? "!border-danger focus:!ring-danger/15" : ""}`}
        {...rest}
      />
      {error && (
        <p id={messageId} role="alert" className="mt-1.5 text-xs font-medium text-danger">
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
