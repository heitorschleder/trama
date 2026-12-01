import { describe, expect, it } from "vitest";
import { readTokens } from "./css-tokens";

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

  it.each(["themes/vintem.css", "themes/balaio.css", "themes/prosa.css"])("%s sets every colour and nothing else", (file) => {
    const theme = readTokens([file]);
    expect(Object.keys(theme).sort()).toEqual(colourNames);
  });
});
