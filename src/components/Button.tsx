import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "danger" | "dangerSolid";

/** The button look, for elements that are not buttons (a link that starts a flow). */
export function buttonClass(variant: ButtonVariant = "secondary"): string {
  return `tr-button tr-button--${variant}`;
}

/** A button that does not submit unless asked to: `type` defaults to "button". */
export function Button({
  variant = "secondary",
  type = "button",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return <button type={type} className={className ? `${buttonClass(variant)} ${className}` : buttonClass(variant)} {...props} />;
}
