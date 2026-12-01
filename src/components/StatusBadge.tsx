import { CircleCheck, CircleDashed, CircleX, Info, TriangleAlert } from "lucide-react";
import { Icon, type IconComponent } from "./Icon.js";

export type Tone = "success" | "warning" | "danger" | "info" | "neutral";

const TONE_ICONS: Record<Tone, IconComponent> = {
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleX,
  info: Info,
  neutral: CircleDashed,
};

/**
 * A status as text on a tinted background, with an icon for the tone (or a specific one, such as a
 * truck for "Shipped"). Colour and icon only repeat what the label says.
 */
export function StatusBadge({ label, tone, icon }: { label: string; tone: Tone; icon?: IconComponent }) {
  return (
    <span className={`tr-badge tr-badge--${tone}`}>
      <Icon icon={icon ?? TONE_ICONS[tone]} size="sm" />
      {label}
    </span>
  );
}
