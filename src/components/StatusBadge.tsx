export type Tone = "success" | "warning" | "danger" | "info" | "neutral";

/** A status as text on a tinted background; the colour only repeats what the label says. */
export function StatusBadge({ label, tone }: { label: string; tone: Tone }) {
  return <span className={`tr-badge tr-badge--${tone}`}>{label}</span>;
}
