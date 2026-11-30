# 0002 — Name, scope and themes

- Status: accepted
- Date: 2026-11-29

## Context

P5 (Vintém dashboard) and M4 (Balaio storefront and seller dashboard) carry near-identical copies of
the same components and the same token file. The only real difference is the palette: Vintém uses
cool greys and a teal accent, Balaio warm greys and an ochre accent.

## Decision

- Name: **Trama** ("weave" in Portuguese, the threads both products are made of). Package
  `@heitorschleder/trama`, matching the account scope; it stays `"private": true` until the owner
  decides to publish.
- Scope: only what both apps already use. Nothing speculative (no modal, no date picker). Framework
  links (`next/link`) are passed in through `linkAs`, so the package does not depend on Next.js.
- Structure tokens (type, space, shape) are shared and not themable. Themes override `--color-*`
  only; a test enforces that each theme sets every colour token and nothing else.
- Every text/background pair is tested against WCAG AA (4.5:1). Focus rings and control borders
  are tested against 3:1.

## Consequences

- `--color-border-strong` became darker than in the apps (Vintém `#b8bfbf` → `#8a9393`, Balaio
  `#bdb7ae` → `#948c81`). The old values were about 1.9:1 against white, below the 3:1 WCAG 1.4.11
  asks for the border that outlines an input. Inputs and secondary buttons now read more clearly;
  dashed empty-state borders look slightly heavier.
- App-specific sizes (`--sidebar-width`, `--facets-width`) stay in the apps.
