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

  it.each(["themes/vintem.css", "themes/balaio.css"])("%s sets every colour and nothing else", (file) => {
    const theme = readTokens([file]);
    expect(Object.keys(theme).sort()).toEqual(colourNames);
  });
});
