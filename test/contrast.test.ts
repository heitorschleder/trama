import { describe, expect, it } from "vitest";
import { contrast, readTokens } from "./css-tokens";

const THEMES = {
  default: ["tokens.css"],
  vintem: ["tokens.css", "themes/vintem.css"],
  balaio: ["tokens.css", "themes/balaio.css"],
  prosa: ["tokens.css", "themes/prosa.css"],
};

/** [foreground, background, minimum ratio]. 4.5 for text, 3 for focus rings and control borders. */
const PAIRS: [string, string, number][] = [
  ["--color-text", "--color-bg", 4.5],
  ["--color-text", "--color-surface", 4.5],
  ["--color-text", "--color-surface-muted", 4.5],
  ["--color-text-muted", "--color-surface", 4.5],
  ["--color-text-muted", "--color-bg", 4.5],
  ["--color-text-muted", "--color-surface-muted", 4.5],
  ["--color-text-inverse", "--color-accent", 4.5],
  ["--color-text-inverse", "--color-accent-hover", 4.5],
  ["--color-text-inverse", "--color-danger-fg", 4.5],
  ["--color-accent", "--color-surface", 4.5],
  ["--color-accent", "--color-bg", 4.5],
  ["--color-accent", "--color-accent-subtle", 4.5],
  ["--color-danger-fg", "--color-surface", 4.5],
  // StatCard deltas and status icons sit on the plain surface.
  ["--color-success-fg", "--color-surface", 4.5],
  ["--color-warning-fg", "--color-surface", 4.5],
  ["--color-info-fg", "--color-surface", 4.5],
  ["--color-neutral-fg", "--color-surface", 4.5],
  ["--color-success-fg", "--color-success-bg", 4.5],
  ["--color-warning-fg", "--color-warning-bg", 4.5],
  ["--color-danger-fg", "--color-danger-bg", 4.5],
  ["--color-info-fg", "--color-info-bg", 4.5],
  ["--color-neutral-fg", "--color-neutral-bg", 4.5],
  ["--color-focus", "--color-surface", 3],
  ["--color-focus", "--color-bg", 3],
  ["--color-border-strong", "--color-surface", 3],
  ["--color-border-strong", "--color-bg", 3],
];

describe.each(Object.entries(THEMES))("%s theme contrast", (_name, files) => {
  const tokens = readTokens(files);
  it.each(PAIRS)("%s on %s ≥ %d", (fg, bg, min) => {
    const [fore, back] = [tokens[fg], tokens[bg]];
    if (!fore || !back) throw new Error(`missing ${fg} or ${bg}`);
    expect(contrast(fore, back)).toBeGreaterThanOrEqual(min);
  });
});
