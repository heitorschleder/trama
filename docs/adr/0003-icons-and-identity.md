# 0003 — Icons, identity and depth

- Status: accepted
- Date: 2026-11-30

## Context

The owner found the first UIs too plain and asked for icons and a clearer identity per product
(portfolio design rules, "Visual richness"). The redesigns of the Vintém dashboard, the Balaio web app
and the Prosa console (U2, U3, U7) need the same building blocks: icons with one size scale and one
stroke, status badges with icons, summary figures, navigation entries, avatars, and a little depth.
Prosa used the Balaio theme because it had none of its own.

## Decision

- **lucide-react is the one icon set,** pinned to an exact version (`1.84.0`) as the package's only
  runtime dependency. Apps import icons from `lucide-react` and pass the component to Trama
  (`icon={Truck}`). Apps list `lucide-react` themselves at the same exact version, so npm installs
  one copy; a different version would nest a second copy for Trama's own icons (and a
  `LucideProvider` in the app would not reach them). `IconComponent` is lucide's `LucideIcon` type.
- **Size and stroke come from CSS,** not props: `.tr-icon` sets `width`, `height` and `stroke-width`
  from `--icon-sm|md|lg|xl` (14/16/20/24 px) and `--icon-stroke` (1.75). CSS beats the svg's own
  attributes, so an icon cannot drift from the scale.
- **An icon never carries meaning alone.** `Icon` without `label` is `aria-hidden`; with `label` it
  is `role="img"` with that name. `StatusBadge`, `StatCard`, `NavItem` and `EmptyState` always render text.
- **Prosa gets its own theme** (`themes/prosa.css`, deep wine accent `#83325e`). The per-product accent
  is `--color-accent` in each theme: teal for Vintém, ochre for Balaio, wine for Prosa. Same rule as
  ADR 0002: themes set every `--color-*` token and nothing else, held to WCAG AA by tests.
- **Depth and motion are tokens:** `--shadow-1` (cards on the page, used by `StatCard`), `--shadow-2`
  (menus and popovers), `--focus-ring-width`/`--focus-ring-offset`, `--duration-fast` (150 ms) and
  `--ease-out`. They are structure tokens, not themed. Motion stays off under `prefers-reduced-motion`.

## Consequences

- Installing the tarball also installs lucide-react (about 30 MB on disk, tree-shaken in bundles:
  only imported icons ship).
- `StatusBadge` lost its coloured dot; the icon replaces it. Existing calls keep working unchanged.
- A lucide upgrade is a Trama release: bump the pin, re-run the specimen e2e and the screenshots.
