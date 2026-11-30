# 0001 — Plain CSS with a `tr-` prefix, compiled with `tsc` only

- Status: accepted
- Date: 2026-11-29

## Context

Vintém's dashboard and Balaio's web app styled these components with CSS Modules. CSS Modules work
inside a Next.js app, but a package that ships `*.module.css` imports forces every consumer's bundler
to process them, and plain Vite, webpack without loaders, or server-side rendering in Node would break.

## Decision

- Components use plain class names with a `tr-` prefix (`tr-button`, `tr-badge--success`). The
  prefix keeps them from colliding with app classes, which is the one thing CSS Modules gave us here.
- The package ships three kinds of stylesheet: `tokens.css` (custom properties), `themes/*.css`
  (colour overrides) and `styles.css` (tokens, base layer and components, in that order). The app
  imports `styles.css` once and, optionally, one theme after it.
- TypeScript is compiled with `tsc` to ES modules plus declarations. No bundler: each component
  stays its own module, so `"use client"` directives survive and tree-shaking is the consumer's.

## Consequences

- Any React 19 app can use the package; Next.js needs no `transpilePackages` setting.
- Class names are global. Two copies of the package in one app would share them, which is harmless
  because the rules are identical.
- No CSS-in-JS runtime and no generated class names, so the markup in tests and screenshots
  matches the markup in production.
