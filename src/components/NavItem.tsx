import { Icon, type IconComponent } from "./Icon.js";
import type { LinkLike } from "./link.js";

/**
 * One entry of an app's main navigation: icon and label in a link. `active` sets aria-current="page";
 * the current entry also changes weight and gets an accent bar, so it does not rely on colour. The style
 * hangs on a class as well, so a `linkAs` wrapper that does not pass aria-current on still shows it
 * (spread the rest props in such wrappers so screen readers hear it too).
 * Put the entries in a `<nav>` list.
 */
export function NavItem({
  href,
  label,
  icon,
  active = false,
  linkAs: Link = "a",
}: {
  href: string;
  label: string;
  icon: IconComponent;
  active?: boolean;
  linkAs?: LinkLike;
}) {
  return (
    <Link href={href} className={active ? "tr-nav-item tr-nav-item--active" : "tr-nav-item"} aria-current={active ? "page" : undefined}>
      <Icon icon={icon} />
      <span>{label}</span>
    </Link>
  );
}
