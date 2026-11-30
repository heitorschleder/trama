import type { ReactNode } from "react";

/** Says what is missing and how to get it. */
export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="tr-empty">
      <p className="tr-empty__title">{title}</p>
      <p className="tr-muted">{children}</p>
    </div>
  );
}
