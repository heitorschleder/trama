# 0004 — Dark mode and charts

- Status: accepted
- Date: 2026-12-08

## Context

The next round of app work adds reports (Vintém volume and method mix, Balaio seller sales, Prosa
support analytics) and a dark theme to the dashboards. The three apps need the same charts and the same
switch. A chart library (Recharts, Chart.js, ECharts) would add 100–400 kB and its own look, theming
and accessibility model, for four simple chart types.

## Decision

- **Every colour token is `light-dark(<light>, <dark>)`.** `:root { color-scheme: light dark }` follows
  the OS; `html[data-color-scheme="light"|"dark"]` pins one. One declaration per token keeps ADR 0002's
  rule (a theme sets every `--color-*` and nothing else) and means no second block to keep in step.
  `light-dark()` needs Chrome 123, Safari 17.5 or Firefox 120 (all from 2024). Older browsers get no
  colours at all, which is acceptable for local showcase apps and noted here.
- **Dark palettes are chosen, not inverted.** Each theme has its own dark neutrals and a lighter accent
  (teal `#4fb8ae`, ochre `#dc9a55`, wine `#d77fb0`), with dark text on accent buttons. The contrast
  tests run every pair in both schemes.
- **`ColorSchemeToggle`** offers System, Light and Dark as radios, stores the choice in
  `localStorage` (`trama-color-scheme`) and sets the attribute on `<html>`. That attribute is the
  single source of truth (`useSyncExternalStore` over a `MutationObserver`), so two toggles on one page
  agree. `colorSchemeScript` goes inline in `<head>` so a server-rendered page does not flash light.
  Blocked storage still switches the page for the visit.
- **Charts are hand-written SVG** with no dependency: `LineChart`, `BarChart`, `Donut`, `Sparkline`.
  They draw in pixels measured with a `ResizeObserver` (600 px on the server), so text is never
  stretched by a `viewBox`. Ticks are 1/2/5 × 10ⁿ and x labels are thinned to fit. The size hook takes
  a callback ref, so a plot that mounts after an empty or loading state is still measured.
- **A missing value is a gap, never a zero.** A line series shorter than its labels (this month against
  last month) or holding `NaN` breaks the line there; the tooltip and the table say "No data".
- **Series colours are four themed tokens, `--color-chart-1..4`,** in a fixed order with the product's
  hue first. They were checked with a colour-blind simulation (adjacent pairs ΔE ≥ 12 under protan and
  deutan) and hold 3:1 on the surface in both schemes (tested). Status colours are not reused as series.
  A donut with more than four slices keeps the three largest and folds the rest into "Other".
- **Colour never carries meaning alone:** a legend names every series (none for a single series, the
  title does that), line series after the first are dashed, the active bar or slice dims the others.
- **Accessibility model:** the plot is one tab stop (`role="img"` with a summary), arrow keys, Home and
  End move between points, Escape clears; the tooltip text is repeated in a polite live region, and the
  full data is in a visually hidden table. `Sparkline` is the exception: it sits beside a figure that
  names it, so it has no axes, tooltip or focus, and its accessible name reads first, last, low and high.

## Consequences

- Apps import nothing new for dark mode beyond the toggle and the head script; their own CSS gets dark
  mode for free if it uses the tokens, and needs a look where it hard-codes colours.
- Charts cover one measure per axis. Stacked bars, dual axes, zoom and animation are out on purpose;
  a second measure means a second chart.
- `tr-chart__plot` clips sideways, so the first render at the server width never widens the page.
