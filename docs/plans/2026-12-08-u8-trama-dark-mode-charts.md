# U8 — Trama dark mode and SVG charts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trama gets a dark colour scheme for all three product themes (`prefers-color-scheme` plus a persisted toggle) and four dependency-free SVG chart components (`LineChart`, `BarChart`, `Donut`, `Sparkline`) that P13, M16 and A9 will use.

**Architecture:** Every `--color-*` token becomes `light-dark(<light>, <dark>)`; `:root { color-scheme: light dark }` follows the OS, and `html[data-color-scheme="light"|"dark"]` (set by `ColorSchemeToggle`, persisted in `localStorage`) pins one. One declaration per token, so the themes stay "every colour token and nothing else". Charts render SVG in pixel coordinates measured with a `ResizeObserver`, inside a shared `<figure>` frame that provides the caption, legend, a focusable plot with arrow-key navigation and a tooltip, a polite live region, and a visually hidden data table.

**Tech Stack:** React 19, TypeScript strict, plain CSS with `tr-` prefix (ADR 0001), Vitest + Testing Library, Playwright on the specimen.

**Spec:** backlog item U8 in `portfolio-roadmap/docs/superpowers/plans/2026-11-29-roadmap-backlog.md`: "`trama`: dark mode (tokens for both themes, `prefers-color-scheme` plus a toggle that persists), and chart components built on SVG with no heavy dependency: `LineChart`, `BarChart`, `Donut`, `Sparkline`, each with axis labels, tooltips, keyboard focus and a table fallback for screen readers. Demo page shows them in both themes. Rebuild the vendored tarball."

## Global Constraints

- No new runtime dependency; `lucide-react` 1.84.0 stays the only one.
- Public text in English; `docs/how-it-works.pt-BR.md` in Portuguese.
- Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Themes set every `--color-*` token and nothing else (test enforced, ADR 0002).
- WCAG AA in both schemes: 4.5:1 text pairs, 3:1 focus/control borders and chart marks.
- Colour never carries meaning alone: legends name series, second+ line series are dashed, table fallback has every value.
- Version becomes `0.3.0`; `npm run vendor` produces `heitorschleder-trama-0.3.0.tgz`. App adoption is P13/M16/A9, not here.
- Specimen data is labelled sample data.

## Palettes (decided; validated with the dataviz validator and the contrast pairs)

Dark neutrals and accents (light values unchanged):

| token | Vintém | Balaio | Prosa |
|---|---|---|---|
| bg | #121616 | #161412 | #151215 |
| surface | #1a1f1f | #1f1d1a | #1f1b1e |
| surface-muted | #232929 | #292623 | #282327 |
| border | #323a3a | #3a3631 | #3a3439 |
| border-strong | #7a8585 | #8a8277 | #8a8088 |
| text | #e5eaea | #ece8e3 | #ebe6ea |
| text-muted | #a2acac | #b0a89e | #aea5ab |
| text-inverse | #0c1212 | #15110d | #140f12 |
| accent | #4fb8ae | #dc9a55 | #d77fb0 |
| accent-hover | #74cbc2 | #e8b47c | #e6a2c8 |
| accent-subtle | #173431 | #3a2a1a | #3a1e2e |
| focus | #5cc4ba | #e0a464 | #e08bbb |
| neutral-bg / fg | #283030 / #c0c9c9 | #2d2a26 / #cbc5bd | #2c282b / #c9c2c7 |

Dark status (all themes): success #15301c/#8bd49c, warning #362a0e/#eec06a, danger #3b1916/#f29d93, info #162a40/#93bbee.

Chart slots `--color-chart-1..4` (fixed order, slot 1 is the product's hue):

| theme | light | dark |
|---|---|---|
| Vintém | #0a8f84, #6a4ce2, #e0701f, #2f7fd8 | #1fa89c, #9887ef, #e7792f, #4d9bf0 |
| Balaio | #b0641c, #2f7fd8, #0f9a8a, #8b55d6 | #d08a3c, #4d9bf0, #2bb3a2, #a487ee |
| Prosa | #a3427a, #2f7fd8, #d9771f, #0f9a8a | #d46aa4, #4d9bf0, #da7a24, #2bb3a2 |

## Review Focus

1. A server-rendered page (Next.js) must not flash light before the stored dark choice applies → `colorSchemeScript` runs in `<head>`; test that it sets the attribute from storage and survives a throwing `localStorage`.
2. `localStorage` unavailable (Safari private mode, blocked cookies) → the toggle still switches the scheme for the session; test with a throwing storage.
3. Charts with empty data, a single point, all-zero values or negative values must not render `NaN` in SVG attributes → tests per chart assert no `NaN` in the markup and an empty message for no data.
4. Narrow containers (390 px) must not overflow sideways or overlap x labels → labels thinned by `pickLabels`; e2e overflow check at 390 px.
5. More than four slices/series → Donut folds the rest into "Other"; LineChart throws a clear error for >4 series (a programming error, caught in dev).

---

### Task 1: Dark tokens and chart tokens

**Files:** Modify `src/styles/tokens.css`, `src/styles/themes/{vintem,balaio,prosa}.css`, `test/css-tokens.ts`, `test/contrast.test.ts`, `test/tokens.test.ts`.

**Interfaces — Produces:** CSS custom properties `--color-chart-1..4` (themed), `--color-*` as `light-dark()`, `:root { color-scheme: light dark }`, `:root[data-color-scheme="light"] { color-scheme: light }`, `:root[data-color-scheme="dark"] { color-scheme: dark }`; `readTokens(files, mode?: "light" | "dark")` resolving `light-dark(a, b)`.

- [ ] Test: `readTokens(["tokens.css"], "dark")["--color-bg"] === "#121616"` and light mode `"#f6f7f7"`; contrast suite runs `describe.each` over theme × mode with the existing PAIRS plus `--color-chart-1..4` on `--color-surface` ≥ 3; tokens test: every `--color-*` value in each theme matches `/^light-dark\(#[0-9a-f]{6}, #[0-9a-f]{6}\)$/i`, and tokens.css contains `color-scheme: light dark` and both `data-color-scheme` rules. Run → FAIL.
- [ ] Implement: values from the Palettes tables; shadows use `light-dark()` for their colour (dark: `rgb(0 0 0 / 0.4)` / `0.5`). Run `npm test` → PASS.
- [ ] Commit.

### Task 2: ColorSchemeToggle and colorSchemeScript

**Files:** Create `src/components/ColorSchemeToggle.tsx` (`"use client"`), `test/components/color-scheme.test.tsx`; CSS `.tr-segmented` in `components.css`.

**Interfaces — Produces:** `ColorSchemeToggle({ label?: string = "Color scheme" })`; `colorSchemeScript: string`; `type ColorScheme = "system" | "light" | "dark"`. Storage key `"trama-color-scheme"`; attribute `data-color-scheme` on `document.documentElement`, removed for `system`.

- [ ] Tests: renders a `radiogroup`-style fieldset (legend = label) with radios "System", "Light", "Dark" (icons Monitor/Sun/Moon, decorative); initial checked comes from storage (default System); choosing Dark sets `html[data-color-scheme=dark]` and storage `dark`; choosing System removes attribute and storage key; with `localStorage.setItem/getItem` throwing, choosing Dark still sets the attribute; `new Function(colorSchemeScript)()` with storage `light` sets the attribute, with garbage value or throwing storage does nothing. → FAIL, implement, PASS.
- [ ] Commit.

### Task 3: Scales and width hook

**Files:** Create `src/charts/scale.ts`, `src/charts/useChartWidth.ts`, `test/charts/scale.test.ts`.

**Interfaces — Produces:** `niceTicks(min: number, max: number, count = 4): number[]` (steps 1/2/5×10ⁿ, first ≤ min, last ≥ max; `[0, 1]` when min = max = 0; equal non-zero min/max expands around the value); `linear([d0, d1], [r0, r1]): (v: number) => number` (d0 = d1 maps to r0); `pickLabels(count: number, max: number): number[]` (evenly spaced indices, always includes first and last, `max ≥ 2`); `useChartWidth(ref, fallback = 600): number` (ResizeObserver; fallback when unavailable).

- [ ] Tests: `niceTicks(0, 37)` → `[0, 10, 20, 30, 40]`; `niceTicks(0, 0)` → `[0, 1]`; `niceTicks(-5, 12)` starts ≤ −5 ends ≥ 12 with equal steps; `niceTicks(5, 5)` contains 5 strictly inside; `linear([0, 10], [100, 0])(5) === 50`; `pickLabels(30, 6)` length ≤ 6 includes 0 and 29; `pickLabels(3, 6)` → `[0, 1, 2]`; `pickLabels(1, 6)` → `[0]`. → FAIL, implement, PASS. Commit.

### Task 4: Chart frame and LineChart

**Files:** Create `src/charts/ChartFrame.tsx`, `src/charts/LineChart.tsx` (`"use client"`), `test/charts/line.test.tsx`; CSS `.tr-chart*` in `components.css`.

**Interfaces:**
- `ChartFrame` (internal): props `{ title, description?, legend?: {name, swatch: string /* css var */, dashed?: boolean, value?: string}[], summary: string, count: number, active: number | null, onActive(i: number | null), tooltip: ReactNode, table: { columns: string[]; rows: string[][] }, children /* svg */, plotRef }`. Renders `<figure class="tr-chart">`, `<figcaption>` (title + muted description), legend `<ul>` when given, plot `<div class="tr-chart__plot" tabIndex=0 role="img" aria-label={summary}>` handling ArrowLeft/ArrowRight/Home/End (wrapping off; first arrow press from null activates index 0) and Escape (null), blur → null; tooltip div `role="presentation"` positioned by the chart; `<p class="tr-visually-hidden" aria-live="polite">` with the active point's text; `<table class="tr-visually-hidden">` with caption = title.
- `LineChart({ title, description?, labels: string[], series: { name: string; values: number[] }[], formatValue?: (v: number) => string, height?: number = 220, empty?: string = "No data for this period." })`. Default `formatValue` = `Intl.NumberFormat("pt-BR").format`. Series i uses `var(--color-chart-${i+1})`, i ≥ 1 dashed (`stroke-dasharray` 6 4, legend shows it). >4 series throws `Error("LineChart takes at most 4 series")`. Y ticks from `niceTicks(min(0, dataMin), dataMax)` with gridlines in `--color-border`; x labels from `pickLabels(labels.length, floor(width / 72))`. Pointer move picks nearest index; active index draws a vertical guide and 8 px dots; tooltip shows label + each series value.

- [ ] Tests: renders figure named by title, svg has one `path.tr-chart__line` per series; y tick texts are formatted (`formatMinor` gives `R$ 0,00`); table has header `["Day"…]`? — columns are `["", ...series names]`, one row per label with formatted values; focusing the plot and pressing ArrowRight shows tooltip text with first label and value, again moves to second, End to last, Escape hides; live region text equals tooltip text; empty labels renders `empty` text and no svg; single point and all-zero render without `NaN` in `container.innerHTML`; 5 series throws. → FAIL, implement, PASS. Commit.

### Task 5: BarChart

**Files:** Create `src/charts/BarChart.tsx`, `test/charts/bar.test.tsx`.

**Interfaces:** `BarChart({ title, description?, data: { label: string; value: number }[], formatValue?, layout?: "vertical" | "horizontal" = "vertical", height?: number = 220, empty? })`. One colour, `--color-chart-1`; bars 2 px apart, 4 px rounded top/end (path), baseline in `--color-border-strong`. Vertical: y ticks + gridlines, x labels thinned. Horizontal: each row = category label line above its bar, value text at the bar end; height = rows × 36. Negative values clamp to 0 bar length but print the real value. Same frame/keyboard/table.

- [ ] Tests: one `rect`/`path.tr-chart__bar` per datum; horizontal shows every label as text; keyboard ArrowRight tooltip "label: value"; table rows; empty; no `NaN` with all zeros. → FAIL, implement, PASS. Commit.

### Task 6: Donut

**Files:** Create `src/charts/Donut.tsx`, `test/charts/donut.test.tsx`.

**Interfaces:** `Donut({ title, description?, data: { label: string; value: number }[], formatValue?, empty? })`. Non-positive values dropped; more than 4 slices → top 3 by value keep slots 1–3, the rest sum into `"Other"` coloured `--color-border-strong`. Arcs with a 2 px surface-coloured stroke between segments; centre shows the formatted total and "Total". Legend: name, value and percentage (one decimal, pt-BR comma). Arrow keys move between segments, active segment gets a thicker ring.

- [ ] Tests: 2 slices → 2 arcs, legend "Pix", percentages sum to 100,0 %; 6 slices → 4 arcs, legend has "Other" with the right sum; single slice renders a full ring (no `NaN`, no zero-length arc); all zero → empty text; keyboard tooltip. → FAIL, implement, PASS. Commit.

### Task 7: Sparkline

**Files:** Create `src/charts/Sparkline.tsx`, `test/charts/sparkline.test.tsx`.

**Interfaces:** `Sparkline({ label: string, values: number[], formatValue?, width?: number = 96, height?: number = 28 })` → `<svg role="img" aria-label="{label}: {first} to {last}, low {min}, high {max}">`, a 1.5 px line in `--color-chart-1` and a dot on the last point. No axes, tooltip or focus: it sits beside a figure that already names itself (ADR 0004 says why). Fewer than 2 values → renders nothing.

- [ ] Tests: aria-label text with formatted values; one value → `null`; no `NaN`. → FAIL, implement, PASS. Commit.

### Task 8: Package, specimen, e2e, docs

**Files:** Modify `src/index.ts`, `test/exports.test.ts`, `test/css-classes.test.ts` (charts dir), `test/fixtures/consumer/render.mjs` (SSR a `LineChart`), `package.json` (0.3.0), `specimen/Specimen.tsx` (toggle in the bar; "Reports" section with all four charts from a 14-day sample series labelled sample data), `e2e/specimen.spec.ts`, README, ADR `docs/adr/0004-dark-mode-and-charts.md`, `docs/how-it-works.pt-BR.md`, screenshots.

- [ ] Exports test lists `ColorSchemeToggle`, `colorSchemeScript`, `LineChart`, `BarChart`, `Donut`, `Sparkline`; css-classes test also scans `src/charts`. Run → FAIL; export; PASS.
- [ ] e2e: choosing Dark sets `--color-bg` computed to dark and survives reload; `colorScheme: "dark"` emulation with no choice gives dark bg; choosing Light under dark emulation gives light bg; chart plot focus + ArrowRight shows tooltip; screenshots `<theme>-dark-<width>.png` for 390/1440 with no sideways overflow.
- [ ] `npm run lint && npm run typecheck && npm run build && npm test && npm run pack:smoke && npm run e2e` green; `SCREENSHOTS=1 npm run e2e`; inspect images.
- [ ] Commit.
