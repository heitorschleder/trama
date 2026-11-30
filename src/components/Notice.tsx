import type { ReactNode } from "react";

export type NoticeTone = "error" | "success" | "info";

/** Feedback after an action. Errors are announced immediately; other notices politely. */
export function Notice({ tone, children }: { tone: NoticeTone; children: ReactNode }) {
  return (
    <div className={`tr-notice tr-notice--${tone}`} role={tone === "error" ? "alert" : "status"}>
      {children}
    </div>
  );
}
