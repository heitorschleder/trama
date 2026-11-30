# S3 — React design system (Trama) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Extract the components and tokens that Vintém's dashboard (P5) and Balaio's web app (M4) both copy into one npm-ready React package, `@heitorschleder/trama`, in a new private repo `trama`, with a Vintém and a Balaio theme.

**Architecture:** Plain TypeScript compiled with `tsc` to ESM + `.d.ts` (no bundler; `"use client"` directives survive). Styles are plain CSS with a `tr-` class prefix (no CSS Modules, so any bundler can consume it): `tokens.css` (structure + a neutral default palette), `themes/vintem.css`, `themes/balaio.css` (colour only), `styles.css` (base + components). Components are thin, framework-neutral (no `next/*` import; links take a `linkAs` component). A Vite specimen page renders every component in both themes for Playwright screenshots and keyboard checks.

**Tech Stack:** TypeScript 6 strict, React 19 (peer), Vitest 4 + @testing-library/react + jsdom, Vite (specimen only), Playwright, ESLint 9, Node 20/22 CI.

**Spec:** `docs/superpowers/specs/2026-11-29-portfolio-roadmap-design.md` (Satellites: "design system React no npm"); backlog item S3.

## Source of truth (what is being extracted)

`vintem/apps/dashboard` and `balaio/apps/web` on `main` hold byte-identical (or nearly) copies of:
`components/{CopyButton,EmptyState,LoadError,Notice,PageHeader,SandboxTag,StatusBadge,SubmitButton,SecretReveal}.tsx`,
`components/{controls,table,Notice,PageHeader,SandboxTag,StatusBadge,SecretReveal}.module.css`, `app/tokens.css`,
`app/globals.css`, `lib/money.ts` (+ tests). The only token differences are the colour values (teal vs. ochre palettes)
and one app-specific width. Keep their visual language exactly: 4px radius, 32px control height, 4px spacing scale,
12–20px type scale, status colours always with a label.

## Global Constraints

- Public text in English. No reference-company brand names, logos or visuals.
- `docs/DESIGN-RULES.md` binds; it ships as `CLAUDE.md` from `repo-template`. §10 self-review before the PR.
- Not published: `package.json` keeps `"private": true`; README documents the one-line change to publish.
- Peer deps: `react >=19`, `react-dom >=19` (SubmitButton uses `useFormStatus`). No runtime dependencies.
- Money is integer minor units; `formatMinor`/`parseAmount` are copied with their existing tests.
- Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. Consumer without Next.js or CSS Modules (plain Vite/webpack) → `import "@heitorschleder/trama/styles.css"` and component imports work from the packed tarball. Pinned by Task 5's pack smoke test.
2. Theme contrast: every text/background token pair in each theme meets WCAG AA (4.5:1 body text, 3:1 for focus ring vs. surface). Pinned by Task 1's contrast test.
3. Double submit → SubmitButton disabled while pending (one click, one request). Pinned by Task 3 test.
4. Field error wiring → input gets `aria-invalid="true"` and `aria-describedby` listing hint and error ids; no error → no `aria-invalid`. Pinned by Task 3 test.
5. Clipboard unavailable (insecure context) → CopyButton says "Copy failed — select the text" instead of throwing. Pinned by Task 2 test.

---

### Task 1: Repo, tokens, themes, base styles

**Files:**
- Create repo: `gh repo create heitorschleder/trama --private --template heitorschleder/repo-template --clone` (from `~/projects/portfolio`), branch `s3-design-system`.
- Create: `package.json`, `tsconfig.json`, `tsconfig.build.json`, `vitest.config.ts`, `eslint.config.mjs`, `.github/workflows/ci.yml`
- Create: `src/styles/tokens.css`, `src/styles/themes/vintem.css`, `src/styles/themes/balaio.css`, `src/styles/base.css`
- Test: `test/contrast.test.ts`, `test/tokens.test.ts`
- Create: `docs/adr/0001-plain-css-with-prefix.md`, `docs/adr/0002-name-and-themes.md`

**Interfaces:**
- Produces: CSS custom properties exactly as in the source `tokens.css` (`--color-*`, `--font-*`, `--text-*`, `--weight-*`, `--space-*`, `--radius`, `--border`, `--control-height`); themes override only `--color-*` on `:root`. Base utility classes renamed with prefix: `tr-num`, `tr-muted`, `tr-mono`, `tr-visually-hidden`, `tr-stack`, `tr-panel`, `tr-details`, `tr-section`.

- [ ] Step 1: `test/contrast.test.ts` — parse each theme (tokens.css merged with theme file) with a small regex reader `readTokens(files: string[]): Record<string,string>`; assert WCAG ratio ≥ 4.5 for: text/bg, text/surface, text-muted/surface, text-muted/bg, text-inverse/accent, text-inverse/accent-hover, accent/surface, each `<status>-fg`/`<status>-bg`, danger-fg/surface; ≥ 3 for focus/surface and border-strong/surface. `test/tokens.test.ts` — every theme defines the same `--color-*` set as `tokens.css`, and no theme sets a non-colour token.
- [ ] Step 2: run `npx vitest run test` → FAIL (files missing).
- [ ] Step 3: write tokens (default palette = Vintém values; `vintem.css` restates them explicitly so switching back from another theme is a file swap), `balaio.css` with the ochre palette, `base.css` from `globals.css` with prefixed utilities. If a pair fails AA, darken the fg value minimally and note it in ADR 0002.
- [ ] Step 4: tests PASS; `npm run lint`, `npm run typecheck`.
- [ ] Step 5: CI workflow: Node 20 and 22 matrix → `npm ci`, lint, typecheck, test, build, pack smoke (added in Task 5), Playwright (Task 6). Commit.

### Task 2: Display components

**Files:** `src/components/{StatusBadge,Notice,EmptyState,SandboxTag,PageHeader,Pager,CopyButton,SecretReveal,Money,LoadError}.tsx`, `src/styles/components.css`, `src/money.ts`, tests in `test/components/*.test.tsx`, `test/money.test.ts`.

**Interfaces:**
- `type Tone = "success" | "warning" | "danger" | "info" | "neutral"`; `StatusBadge({ label: string; tone: Tone })` → `<span class="tr-badge tr-badge--<tone>">`.
- `Notice({ tone: "error" | "success" | "info"; children })` → `role="alert"` for error, `role="status"` otherwise.
- `EmptyState({ title: string; children })`.
- `SandboxTag({ description: string })` → visible text "Sandbox", `title={description}` plus the description in a `tr-visually-hidden` span (touch/screen-reader users get it too).
- `type LinkLike = ElementType<{ href: string; className?: string; children?: ReactNode }>`.
- `PageHeader({ title; badge?; description?; back?: { href; label }; linkAs?: LinkLike = "a"; children? })` — back link text `← {label}`.
- `Pager({ previous?: { href; label }; next?: { href; label }; linkAs?; label = "Pages" })` → `<nav aria-label>`; renders nothing when both absent.
- `CopyButton({ value: string; label?: string = "Copy" })` — "use client"; states idle/"Copied"/"Copy failed — select the text"; `aria-live="polite"`.
- `SecretReveal({ title: string; secret: string })` — "Store it now. It is not shown again."
- `Money({ minor: number; currency: string })` → `<span class="tr-num">{formatMinor(...)}</span>`.
- `LoadError({ title?: string = "This page could not load"; children: ReactNode; retry: () => void })` — "use client"; heading + explanation + "Try again" secondary button.
- `src/money.ts`: `formatMinor(minor: number, currency: string): string`, `parseAmount(input: string): ParsedAmount` copied verbatim from `vintem/apps/dashboard/lib/money.ts` with its tests.

- [ ] Step 1: tests per component: class/role per tone; PageHeader renders custom `linkAs` with href; Pager renders nothing with no links and only the present side otherwise; CopyButton → "Copied" when `navigator.clipboard.writeText` resolves and the failure text when it rejects or `navigator.clipboard` is undefined; LoadError calls `retry` on click; SandboxTag exposes description to `getByText`; Money formats `123456, "BRL"` as `R$ 1.234,56`. Copy money tests.
- [ ] Step 2: run → FAIL.
- [ ] Step 3: implement; CSS ported from the module files with `tr-` BEM-ish names (`tr-badge`, `tr-notice--error`, `tr-page-header__back`, `tr-pager`, `tr-reveal`, `tr-empty`).
- [ ] Step 4: PASS; commit.

### Task 3: Controls

**Files:** `src/components/{Button,SubmitButton,Field,Input,Table}.tsx`, CSS in `src/styles/components.css`, tests.

**Interfaces:**
- `type ButtonVariant = "primary" | "secondary" | "danger" | "dangerSolid"`; `buttonClass(variant?: ButtonVariant): string` (for links styled as buttons); `Button(props: ButtonHTMLAttributes & { variant?: ButtonVariant })`, `type` defaults to `"button"`.
- `SubmitButton({ children; pendingLabel: string; variant?; ariaLabel? })` — "use client"; `disabled` and shows `pendingLabel` while `useFormStatus().pending`.
- `Field({ id: string; label: ReactNode; hint?: ReactNode; error?: string; children: (control: ControlProps) => ReactNode })` where `ControlProps = { id: string; "aria-describedby"?: string; "aria-invalid"?: true }`; hint id `${id}-hint`, error id `${id}-error` with `role` none (error text sits next to the field; the form's Notice announces).
- `Input`, `Textarea`, `Select`: native props passthrough, add `tr-input` to className.
- `Table({ children; label?: string })` → `<div class="tr-table-wrap" role="region" aria-label={label} tabIndex={0 when label}>` + `<table class="tr-table">` (scrollable region is keyboard reachable); numeric cells use `tr-num`.

- [ ] Step 1: tests: Button default type="button" and variant class; SubmitButton inside a `<form action={async () => await pendingPromise}>` → after click, button disabled and shows pendingLabel, second click doesn't call action twice; resolves → enabled again. Field with hint+error → control receives `aria-invalid` and `aria-describedby="x-hint x-error"`; without error → no `aria-invalid`, describedby only hint; label `htmlFor` = id. Table with label → region role named.
- [ ] Step 2: FAIL. Step 3: implement. Step 4: PASS; commit.

### Task 4: Package entry and build

**Files:** `src/index.ts` (named exports of everything above + types), `package.json` exports map, `scripts/copy-css.mjs`.

**Interfaces:** `exports`: `"."` → `dist/index.js` + types; `"./styles.css"` (tokens + base + components concatenated in that order), `"./tokens.css"`, `"./themes/vintem.css"`, `"./themes/balaio.css"`; `"sideEffects": ["**/*.css"]`; `"files": ["dist"]`.

- [ ] Step 1: `test/exports.test.ts` — every name in an expected list is exported from `src/index.ts`; built `dist/` client files start with `"use client"` (run after build in CI, skip if no dist).
- [ ] Step 2–4: implement `build` = `tsc -p tsconfig.build.json && node scripts/copy-css.mjs`; PASS; commit.

### Task 5: Pack smoke test

**Files:** `scripts/pack-smoke.sh`, `test/fixtures/consumer/{package.json,tsconfig.json,main.tsx,render.mjs}`.

- [ ] Step 1: script runs `npm pack`, installs the tarball into a temp copy of the fixture, runs `tsc --noEmit` on `main.tsx` (uses `PageHeader`, `Field`, `StatusBadge` with typed props) and `node render.mjs` that `renderToString`s a `StatusBadge` and checks the CSS files resolve via `import.meta.resolve`. Expected: `pack smoke: ok`.
- [ ] Step 2: run it (fails before Task 4 exports exist; passes now); wire into CI; commit.

### Task 6: Specimen page, screenshots, docs

**Files:** `specimen/{index.html,main.tsx,Specimen.tsx,vite.config.ts}`, `e2e/specimen.spec.ts`, `playwright.config.ts`, `README.md`, `docs/how-it-works.pt-BR.md`, `docs/plans/2026-11-29-s3-react-design-system.md`.

- [ ] Step 1: Specimen renders a realistic sample screen per theme (theme switch via a `<select>` that swaps the theme stylesheet): page header with sandbox tag and back link, a notice, a form with fields (one in error), buttons in all variants, a payments-like table with badges and `Money`, pager, empty state, secret reveal. Sample data labelled as sample.
- [ ] Step 2: `e2e/specimen.spec.ts`: page loads without console errors; Tab order reaches buttons and inputs with a visible focus outline (computed `outline-style` ≠ none); theme switch changes `--color-accent`; screenshots at 390px and 1440px for both themes into `docs/screenshots/`.
- [ ] Step 3: README: what it is, install from tarball (`npm pack` / `file:`), usage with Next.js (`linkAs={Link}`), theming, the component list, how to publish (remove `private`), "Built with AI under the direction and review of Heitor Schleder". pt-BR study guide. ADRs done in Task 1.
- [ ] Step 4: full suite green; commit.

## Out of scope (follow-ups for the owner)

Switching `vintem/apps/dashboard` and `balaio/apps/web` to consume the package needs a registry or vendored tarball; propose it as a backlog item rather than doing it here.
