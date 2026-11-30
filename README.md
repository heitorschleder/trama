# Trama

React components and design tokens shared by the two web apps of this portfolio: the Vintém
merchant dashboard (payments) and the Balaio storefront and seller dashboard (marketplace). Both apps
carried copies of the same components; Trama is that code in one package, with one theme per product.

![Specimen, Vintém theme](docs/screenshots/vintem-1440.png)

| Vintém theme, 390 px | Balaio theme, 390 px |
| --- | --- |
| ![](docs/screenshots/vintem-390.png) | ![](docs/screenshots/balaio-390.png) |

## What is in it

| Component | What it is for |
| --- | --- |
| `Button`, `buttonClass` | Buttons in four variants (`primary`, `secondary`, `danger`, `dangerSolid`); `type` defaults to `"button"`. `buttonClass()` gives a link the same look. |
| `SubmitButton` | Disabled and relabelled while its form's action runs, so one click sends one request. |
| `Field`, `Input`, `Textarea`, `Select` | A labelled control with hint and error; `Field` hands the control its `id`, `aria-describedby` and `aria-invalid`. The error is not a live region: show a `Notice` (or move focus) when a submit fails. |
| `Table` | Data table that scrolls sideways on narrow screens; with `label` it is a focusable region. Use `className="tr-num"` on numeric cells. |
| `Pager` | Previous/next links for cursor pagination. |
| `PageHeader` | Back link, `h1`, badge, description and page actions. |
| `StatusBadge` | Status text on a tinted background (`success`, `warning`, `danger`, `info`, `neutral`). |
| `Notice` | Feedback after an action; errors use `role="alert"`, the rest `role="status"`. |
| `EmptyState` | What is missing and how to get it. |
| `LoadError` | A page that could not load its data, with a retry button. |
| `SandboxTag` | Marks the sandbox environment; the description is read out, not only shown on hover. |
| `CopyButton`, `SecretReveal` | Copy a value; show a credential once. Clipboard failures tell the user to select the text. |
| `Money`, `formatMinor`, `parseAmount` | Amounts as integer minor units (`2500` = `R$ 25,00`); parsing never goes through floating point. |

Nothing else. A component joins when an app needs it in two places, not before.

## Use it

The package is not published (`"private": true`). Build a tarball and install it:

```bash
npm ci && npm run build && npm pack          # → heitorschleder-trama-0.1.0.tgz
cd ../your-app && npm install ../trama/heitorschleder-trama-0.1.0.tgz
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

## Tokens and themes

`tokens.css` declares every colour, type size, space and radius as a CSS custom property. Structure
(type, space, shape) is the same everywhere; a theme overrides only the `--color-*` properties.

- `themes/vintem.css`: cool greys, deep teal accent. Also the default.
- `themes/balaio.css`: warm greys, deep ochre accent.

Tests hold every theme to WCAG AA: 4.5:1 for each text/background pair the components use, 3:1 for
focus rings and input borders. See [ADR 0002](docs/adr/0002-name-and-themes.md).

## Develop

```bash
npm ci
npm test              # unit tests (Vitest + Testing Library), token contrast tests
npm run lint && npm run typecheck
npm run build         # tsc → dist/, plus the stylesheets
npm run pack:smoke    # installs the tarball into a throwaway app, type-checks and renders it
npm run specimen      # every component on one page, both themes: http://localhost:8431
npm run e2e           # Playwright on the specimen: theme switch, keyboard focus, form states
SCREENSHOTS=1 npm run e2e   # also refreshes docs/screenshots/
```

To publish later: remove `"private": true` from `package.json`, then `npm publish --access public`
(or `restricted` for a private scope).

## Decisions

- [0001 — Plain CSS with a `tr-` prefix, compiled with `tsc` only](docs/adr/0001-plain-css-with-prefix.md)
- [0002 — Name, scope and themes](docs/adr/0002-name-and-themes.md)

---

Built with AI under the direction and review of Heitor Schleder.
