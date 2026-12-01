import type { ReactNode } from "react";
import { Icon, type IconComponent } from "./Icon.js";

/** Says what is missing and how to get it; `action` is the control that fills it, when the page has one. */
export function EmptyState({ title, children, icon, action }: { title: string; children: ReactNode; icon?: IconComponent; action?: ReactNode }) {
  return (
    <div className="tr-empty">
      {icon && (
        <span className="tr-empty__icon">
          <Icon icon={icon} size="lg" />
        </span>
      )}
      <p className="tr-empty__title">{title}</p>
      <p className="tr-muted">{children}</p>
      {action && <div className="tr-empty__action">{action}</div>}
    </div>
  );
}
