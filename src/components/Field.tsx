import type { ReactNode } from "react";

/** Props a Field hands to its control so the label, hint and error are announced with it. */
export type ControlProps = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
};

/**
 * A labelled form control with an optional hint and error. The control is rendered by the caller
 * (any input, select or textarea) and receives the ids it needs through `children(control)`.
 */
export function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  children: (control: ControlProps) => ReactNode;
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ");
  const control: ControlProps = { id };
  if (describedBy) control["aria-describedby"] = describedBy;
  if (error) control["aria-invalid"] = true;

  return (
    <div className="tr-field">
      <label htmlFor={id} className="tr-field__label">
        {label}
      </label>
      {children(control)}
      {hint && (
        <span id={hintId} className="tr-field__hint">
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} className="tr-field__error">
          {error}
        </span>
      )}
    </div>
  );
}
