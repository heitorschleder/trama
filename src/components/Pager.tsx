import type { LinkLike, LinkTarget } from "./link.js";

/** Previous/next links for cursor-paginated lists. Renders nothing when there is no other page. */
export function Pager({
  previous,
  next,
  label = "Pages",
  linkAs: Link = "a",
}: {
  previous?: LinkTarget;
  next?: LinkTarget;
  label?: string;
  linkAs?: LinkLike;
}) {
  if (!previous && !next) return null;
  return (
    <nav className="tr-pager" aria-label={label}>
      <span>{previous && <Link href={previous.href}>← {previous.label}</Link>}</span>
      <span>{next && <Link href={next.href}>{next.label} →</Link>}</span>
    </nav>
  );
}
