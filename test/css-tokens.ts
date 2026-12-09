import { readFileSync } from "node:fs";
import { join } from "node:path";

const STYLES = join(import.meta.dirname, "../src/styles/");

export type Mode = "light" | "dark";

/** The raw custom properties declared in the given stylesheets; later files win, as in the cascade. */
export function readRawTokens(files: string[]): Record<string, string> {
  const tokens: Record<string, string> = {};
  for (const file of files) {
    const css = readFileSync(STYLES + file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const [, name, value] of css.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
      if (name && value) tokens[name] = value.trim();
    }
  }
  return tokens;
}

/** The custom properties as the given colour scheme resolves them: `light-dark(a, b)` becomes a or b. */
export function readTokens(files: string[], mode: Mode = "light"): Record<string, string> {
  const resolved: Record<string, string> = {};
  for (const [name, value] of Object.entries(readRawTokens(files))) {
    const pair = /^light-dark\(\s*([^,]+?)\s*,\s*([^)]+?)\s*\)$/.exec(value);
    resolved[name] = pair ? (mode === "light" ? pair[1] : pair[2]) ?? value : value;
  }
  return resolved;
}

function channel(hex: string, offset: number): number {
  const c = parseInt(hex.slice(offset, offset + 2), 16) / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`expected #rrggbb, got ${hex}`);
  return 0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5);
}

/** WCAG 2.x contrast ratio between two #rrggbb colours. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}
