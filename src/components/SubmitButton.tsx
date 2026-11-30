"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { buttonClass, type ButtonVariant } from "./Button.js";

/** A submit button that is disabled while its form's action runs, so one click sends one request. */
export function SubmitButton({
  children,
  pendingLabel,
  variant = "primary",
  ariaLabel,
}: {
  children: ReactNode;
  pendingLabel: string;
  variant?: ButtonVariant;
  /** A fuller name when the visible text is ambiguous ("Remove" in a list of endpoints). */
  ariaLabel?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={buttonClass(variant)} disabled={pending} aria-label={pending ? undefined : ariaLabel}>
      {pending ? pendingLabel : children}
    </button>
  );
}
