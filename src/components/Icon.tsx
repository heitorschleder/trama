import type { LucideIcon } from "lucide-react";

/** A lucide icon component (`import { Truck } from "lucide-react"`). */
export type IconComponent = LucideIcon;

export type IconSize = "sm" | "md" | "lg" | "xl";

/**
 * An outline icon at one of the kit's sizes and its one stroke weight (both set in CSS from tokens).
 * Without `label` it is decorative and hidden from assistive tech, so put a text label next to it;
 * with `label` it is an image with that name, for icon-only places.
 */
export function Icon({ icon: Svg, size = "md", label, className }: { icon: IconComponent; size?: IconSize; label?: string; className?: string }) {
  const classes = className ? `tr-icon tr-icon--${size} ${className}` : `tr-icon tr-icon--${size}`;
  return label ? (
    <Svg className={classes} role="img" aria-label={label} focusable="false" />
  ) : (
    <Svg className={classes} aria-hidden="true" focusable="false" />
  );
}
