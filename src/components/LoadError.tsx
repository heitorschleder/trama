"use client";

import { useId, type ReactNode } from "react";

/**
 * Shown when a page cannot load its data. The children say which service failed and what to check;
 * the button runs the page's retry (Next.js error boundaries pass `reset`).
 */
export function LoadError({
  title = "This page could not load",
  children,
  retry,
}: {
  title?: string;
  children: ReactNode;
  retry: () => void;
}) {
  const titleId = useId();
  return (
    <section className="tr-stack" aria-labelledby={titleId}>
      <h1 id={titleId}>{title}</h1>
      <div className="tr-muted">{children}</div>
      <div>
        <button type="button" onClick={retry} className="tr-button tr-button--secondary">
          Try again
        </button>
      </div>
    </section>
  );
}
