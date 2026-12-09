import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readRawTokens, readTokens } from "./css-tokens";

const base = readTokens(["tokens.css"]);
const colourNames = Object.keys(base).filter((name) => name.startsWith("--color-")).sort();

describe("tokens", () => {
  it("defines the structural scale the components use", () => {
    for (const name of ["--font-sans", "--font-mono", "--text-xs", "--text-xl", "--space-1", "--space-8", "--radius", "--border", "--control-height"]) {
      expect(base[name], name).toBeDefined();
    }
  });

  it("defines the icon, elevation, focus, motion and avatar scales", () => {
    expect(base).toMatchObject({
      "--icon-sm": "14px",
      "--icon-md": "16px",
      "--icon-lg": "20px",
      "--icon-xl": "24px",
      "--icon-stroke": "1.75",
      "--focus-ring-width": "2px",
      "--focus-ring-offset": "2px",
      "--duration-fast": "150ms",
      "--avatar-sm": "24px",
      "--avatar-md": "32px",
      "--avatar-lg": "40px",
      "--radius-full": "999px",
    });
    expect(base["--shadow-1"]).toBeDefined();
    expect(base["--shadow-2"]).toBeDefined();
  });

  it("resolves light-dark() per scheme", () => {
    expect(readTokens(["tokens.css"], "light")["--color-bg"]).toBe("#f6f7f7");
    expect(readTokens(["tokens.css"], "dark")["--color-bg"]).toBe("#121616");
  });

  it("follows the OS scheme unless the page pins one", () => {
    const css = readFileSync(join(import.meta.dirname, "../src/styles/tokens.css"), "utf8").replace(/\s+/g, " ");
    expect(css).toContain("color-scheme: light dark;");
    expect(css).toContain(':root[data-color-scheme="light"] { color-scheme: light; }');
    expect(css).toContain(':root[data-color-scheme="dark"] { color-scheme: dark; }');
  });

  it.each(["tokens.css", "themes/vintem.css", "themes/balaio.css", "themes/prosa.css"])("%s gives every colour a light and a dark value", (file) => {
    const colours = Object.entries(readRawTokens([file])).filter(([name]) => name.startsWith("--color-"));
    expect(colours.length).toBeGreaterThan(0);
    for (const [name, value] of colours) expect(value, name).toMatch(/^light-dark\(#[0-9a-f]{6}, #[0-9a-f]{6}\)$/i);
  });

  it.each(["themes/vintem.css", "themes/balaio.css", "themes/prosa.css"])("%s sets every colour and nothing else", (file) => {
    const theme = readTokens([file]);
    expect(Object.keys(theme).sort()).toEqual(colourNames);
  });
});
