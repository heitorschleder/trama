import type { ReactNode } from "react";

/**
 * A data table that scrolls sideways on narrow screens instead of squeezing columns. With a label,
 * the scroll container is a named region that keyboard users can focus and scroll.
 * Put `className="tr-num"` on numeric cells so amounts align right with tabular figures.
 */
export function Table({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <div className="tr-table-wrap" {...(label ? { role: "region", "aria-label": label, tabIndex: 0 } : {})}>
      <table className="tr-table">{children}</table>
    </div>
  );
}
