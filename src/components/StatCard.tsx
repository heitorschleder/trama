import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { Icon, type IconComponent } from "./Icon.js";

/**
 * A change against an earlier period. `trend` picks the arrow; `tone` says whether the change is good
 * news (more refunds is "up" and "negative"). The text carries the meaning; arrow and colour repeat it.
 */
export type StatDelta = { text: string; trend: "up" | "down" | "flat"; tone?: "positive" | "negative" | "neutral" };

const TREND_ICONS = { up: ArrowUpRight, down: ArrowDownRight, flat: ArrowRight } as const;

/** One summary figure at the top of a dashboard. Put several in a `tr-stat-row`. */
export function StatCard({ label, value, icon, delta }: { label: string; value: ReactNode; icon?: IconComponent; delta?: StatDelta }) {
  return (
    <div className="tr-stat">
      <p className="tr-stat__label">
        {icon && <Icon icon={icon} />}
        {label}
      </p>
      <p className="tr-stat__value tr-num">{value}</p>
      {delta && (
        <p className={`tr-stat__delta tr-stat__delta--${delta.tone ?? "neutral"}`}>
          <Icon icon={TREND_ICONS[delta.trend]} size="sm" />
          {delta.text}
        </p>
      )}
    </div>
  );
}
