import type { ReactNode } from "react";
import type { LinkLike, LinkTarget } from "./link.js";

/** The top of a page: an optional way back, the h1 with a status badge, and the page's actions. */
export function PageHeader({
  title,
  badge,
  description,
  back,
  linkAs: Link = "a",
  children,
}: {
  title: ReactNode;
  badge?: ReactNode;
  description?: ReactNode;
  back?: LinkTarget;
  linkAs?: LinkLike;
  /** Actions for the page, shown on the right (below the title on narrow screens). */
  children?: ReactNode;
}) {
  return (
    <div className="tr-page-header">
      <div className="tr-page-header__titles">
        {back && (
          <Link href={back.href} className="tr-page-header__back">
            ← {back.label}
          </Link>
        )}
        <div className="tr-page-header__title-row">
          <h1>{title}</h1>
          {badge}
        </div>
        {description && <p className="tr-page-header__description">{description}</p>}
      </div>
      {children}
    </div>
  );
}
