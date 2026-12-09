# Trama

React components and design tokens shared by the web apps of this portfolio: the Vintém merchant
dashboard (payments), the Balaio storefront and seller dashboard (marketplace) and the Prosa chat widget
and operator console (support). The apps carried copies of the same components; Trama is that code in
one package, with one theme per product.

![Specimen, Vintém theme](docs/screenshots/vintem-1440.png)

| Vintém theme, 390 px | Balaio theme, 390 px | Prosa theme, 390 px |
| --- | --- | --- |
| ![](docs/screenshots/vintem-390.png) | ![](docs/screenshots/balaio-390.png) | ![](docs/screenshots/prosa-390.png) |

## What is in it

| Component | What it is for |
| --- | --- |
| `Button`, `buttonClass` | Buttons in four variants (`primary`, `secondary`, `danger`, `dangerSolid`); `type` defaults to `"button"`. `buttonClass()` gives a link the same look. |
| `SubmitButton` | Disabled and relabelled while its form's action runs, so one click sends one request. |
| `Field`, `Input`, `Textarea`, `Select` | A labelled control with hint and error; `Field` hands the control its `id`, `aria-describedby` and `aria-invalid`. The error is not a live region: show a `Notice` (or move focus) when a submit fails. |
| `Table` | Data table that scrolls sideways on narrow screens; with `label` it is a focusable region. Use `className="tr-num"` on numeric cells. |
| `Pager` | Previous/next links for cursor pagination. |
| `PageHeader` | Back link, `h1`, badge, description and page actions. |
| `Icon` | A lucide icon at the kit's size (`sm` 14, `md` 16, `lg` 20, `xl` 24 px) and stroke. Hidden from screen readers unless it gets a `label`. |
| `StatusBadge` | Status text with an icon on a tinted background (`success`, `warning`, `danger`, `info`, `neutral`); `icon` swaps the tone's icon (a truck for "Shipped"). |
| `StatCard` | One summary figure: label, value, and an optional change (`delta`: text, `up`/`down`/`flat`, good or bad news). Several go in a `tr-stat-row`. |
| `NavItem` | A main-navigation link with icon and label; `active` sets `aria-current="page"`. |
| `Avatar`, `initials` | A person's initials in a circle; `decorative` when the name is written next to it. |
| `Notice` | Feedback after an action; errors use `role="alert"`, the rest `role="status"`. |
| `EmptyState` | What is missing and how to get it, with an optional icon and the action that fills it. |
| `LoadError` | A page that could not load its data, with a retry button. |
| `SandboxTag` | Marks the sandbox environment; the description is read out, not only shown on hover. |
| `CopyButton`, `SecretReveal` | Copy a value; show a credential once. Clipboard failures tell the user to select the text. |
| `LineChart` | Values over days or weeks, up to four series (second and later dashed, named in a legend). |
| `BarChart` | One measure per category: `vertical` for days, `horizontal` for long names such as decline reasons. |
| `Donut` | Parts of a whole with value and share in the legend; past four slices the rest becomes "Other". |
| `Sparkline` | A small trend beside a figure; its accessible name reads first, last, low and high. |
| `ColorSchemeToggle`, `colorSchemeScript` | System, Light or Dark, remembered in `localStorage`; the script applies the choice before the first paint. |
| `Money`, `formatMinor`, `parseAmount` | Amounts as integer minor units (`2500` = `R$ 25,00`); parsing never goes through floating point. |

Nothing else. A component joins when an app needs it in two places, not before (the second batch,
icons to avatars, came with the UI redesign of all three apps).

Icons come from [lucide](https://lucide.dev), pinned in Trama's `dependencies`, so apps import them
from `lucide-react` and hand the component over: `<NavItem icon={CreditCard} … />`. See
[ADR 0003](docs/adr/0003-icons-and-identity.md).

## Use it

The package is not published (`"private": true`). Build a tarball and install it:

```bash
npm ci
npm run vendor -- ../prosa/apps/web     # builds, writes vendor/heitorschleder-trama-0.3.0.tgz there,
                                        # removes the older Trama tarball
cd ../prosa/apps/web && npm install ./vendor/heitorschleder-trama-0.3.0.tgz
```

Import the stylesheet once at the root, then a theme after it if you want one other than the default:

```tsx
// app/layout.tsx (Next.js)
import "@heitorschleder/trama/styles.css";
import "@heitorschleder/trama/themes/balaio.css";
```

```tsx
import Link from "next/link";
import { useActionState } from "react";
import { Field, Input, Notice, PageHeader, StatusBadge, SubmitButton } from "@heitorschleder/trama";

<PageHeader title="pay_123" back={{ href: "/payments", label: "Payments" }} linkAs={Link} badge={<StatusBadge label="Captured" tone="success" />} />

// React resets a form after its action runs, so the action returns what was submitted
// and the fields get it back as defaultValue; a failed submit keeps what the person typed.
const [state, action] = useActionState(refund, { values: { amount: "" } });

<form action={action}>
  {state.error && <Notice tone="error">The refund was not sent. Check the amount below.</Notice>}
  <Field id="amount" label="Amount" hint="Up to R$ 120,00" error={state.error}>
    {(control) => <Input {...control} name="amount" inputMode="decimal" defaultValue={state.values.amount} />}
  </Field>
  <SubmitButton pendingLabel="Refunding…">Refund</SubmitButton>
</form>
```

`linkAs` takes any component that renders a link from `href` (`"a"` by default), so the package does
not depend on Next.js or a router. Components that need the browser carry `"use client"`.

Peer dependencies: React 19 and React DOM 19 (`SubmitButton` uses `useFormStatus`).

## Charts

Charts are plain SVG, measured to their container, with no chart library. Every chart is a `<figure>`
named by its `title`. The plot is one tab stop: the arrow keys, Home and End move between points, Escape
clears. The tooltip text is also read out through a polite live region, and the full data sits in a
visually hidden table.

```tsx
import { BarChart, Donut, LineChart, Sparkline, formatMinor } from "@heitorschleder/trama";

const brl = (minor: number) => formatMinor(minor, "BRL");

<LineChart
  title="Volume per day"
  labels={days}                                   // ["1 Dec", "2 Dec", …]
  series={[{ name: "Pix", values: pix }, { name: "Card", values: card }]}
  formatValue={brl}                               // tooltip and table
  tickFormat={(m) => `R$ ${Math.round(m / 100)}`} // shorter axis ticks
  xLabel="Day"
/>
<BarChart title="Decline reasons" layout="horizontal" data={[{ label: "Insufficient funds", value: 23 }]} />
<Donut title="Method mix" data={[{ label: "Pix", value: 3280300 }, { label: "Card", value: 2153600 }]} formatValue={brl} />
<Sparkline label="Volume, last 14 days" values={totals} formatValue={brl} />
```

A line series may be shorter than `labels` (this month against last month): the missing days leave a
gap and read "No data", never zero. Pass `empty="No refunds in this period."` to say what is missing when there is no data. Series take
`--color-chart-1` to `--color-chart-4` in order. Slot 1 is the product's own hue. The slots were checked
for colour-blind separation and hold 3:1 on the surface in both schemes. See
[ADR 0004](docs/adr/0004-dark-mode-and-charts.md).

## Dark mode

Every colour token has a light and a dark value (`light-dark()`), so a page follows the OS setting with
no extra work. To let people choose, put the toggle in the app's header and the script in `<head>`, so a
stored choice applies before the first paint:

```tsx
// app/layout.tsx (Next.js)
import { ColorSchemeToggle, colorSchemeScript } from "@heitorschleder/trama";

<html lang="en" suppressHydrationWarning>
  <head>
    <script dangerouslySetInnerHTML={{ __html: colorSchemeScript }} />
  </head>
  <body>
    <header>… <ColorSchemeToggle /></header>
```

The choice is stored under `trama-color-scheme` and set as `data-color-scheme` on `<html>`. "System"
removes both. `light-dark()` needs Chrome 123, Safari 17.5 or Firefox 120.

| Vintém, dark, 1440 px | Balaio, dark, 390 px | Prosa, dark, 390 px |
| --- | --- | --- |
| ![](docs/screenshots/vintem-dark-1440.png) | ![](docs/screenshots/balaio-dark-390.png) | ![](docs/screenshots/prosa-dark-390.png) |

## Tokens and themes

`tokens.css` declares every colour, type size, space and radius as a CSS custom property. Structure
(type, space, shape) is the same everywhere; a theme overrides only the `--color-*` properties.

- `themes/vintem.css`: cool greys, deep teal accent. Also the default.
- `themes/balaio.css`: warm greys, deep ochre accent.
- `themes/prosa.css`: neutral greys, deep wine accent.

Besides colour, type, space and shape, the tokens cover icon sizes and stroke (`--icon-*`), avatar
sizes, elevation (`--shadow-1` for cards, `--shadow-2` for menus), the focus ring and motion
(`--duration-fast`, 150 ms, off under reduced motion).

Tests hold every theme, in both schemes, to WCAG AA: 4.5:1 for each text/background pair the components use, 3:1 for
focus rings and input borders. See [ADR 0002](docs/adr/0002-name-and-themes.md).

## Develop

```bash
npm ci
npm test              # unit tests (Vitest + Testing Library), token contrast tests
npm run lint && npm run typecheck
npm run build         # tsc → dist/, plus the stylesheets
npm run pack:smoke    # installs the tarball into a throwaway app, type-checks and renders it
npm run specimen      # every component on one page, every theme: http://localhost:8431
npm run e2e           # Playwright on the specimen: theme switch, keyboard focus, form states
SCREENSHOTS=1 npm run e2e   # also refreshes docs/screenshots/
```

To publish later: remove `"private": true` from `package.json`, then `npm publish --access public`
(or `restricted` for a private scope).

## Decisions

- [0001 — Plain CSS with a `tr-` prefix, compiled with `tsc` only](docs/adr/0001-plain-css-with-prefix.md)
- [0002 — Name, scope and themes](docs/adr/0002-name-and-themes.md)
- [0003 — Icons, identity and depth](docs/adr/0003-icons-and-identity.md)
- [0004 — Dark mode and charts](docs/adr/0004-dark-mode-and-charts.md)

---

Built with AI under the direction and review of Heitor Schleder.
