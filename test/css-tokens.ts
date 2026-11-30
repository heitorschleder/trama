import { readFileSync } from "node:fs";
import { join } from "node:path";

const STYLES = join(import.meta.dirname, "../src/styles/");

/** Reads the custom properties declared in the given stylesheets; later files win, as in the cascade. */
export function readTokens(files: string[]): Record<string, string> {
  const tokens: Record<string, string> = {};
  for (const file of files) {
    const css = readFileSync(STYLES + file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const [, name, value] of css.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
      if (name && value) tokens[name] = value.trim();
    }
  }
  return tokens;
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
