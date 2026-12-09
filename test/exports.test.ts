import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import * as trama from "../src/index";

const EXPECTED = [
  "Avatar",
  "BarChart",
  "ColorSchemeToggle",
  "Donut",
  "LineChart",
  "Sparkline",
  "colorSchemeScript",
  "Icon",
  "NavItem",
  "StatCard",
  "initials",
  "Button",
  "buttonClass",
  "CopyButton",
  "EmptyState",
  "Field",
  "Input",
  "LoadError",
  "Money",
  "Notice",
  "PageHeader",
  "Pager",
  "SandboxTag",
  "SecretReveal",
  "Select",
  "StatusBadge",
  "SubmitButton",
  "Table",
  "Textarea",
  "formatMinor",
  "parseAmount",
];

describe("package entry", () => {
  it("exports every component and helper", () => {
    expect(Object.keys(trama).sort()).toEqual([...EXPECTED].sort());
  });
});

const DIST = join(import.meta.dirname, "../dist");

describe.runIf(existsSync(DIST))("built package", () => {
  it("keeps the use-client directive on components that need the browser", () => {
    for (const file of ["components/CopyButton.js", "components/LoadError.js", "components/SubmitButton.js", "components/ColorSchemeToggle.js", "charts/LineChart.js", "charts/BarChart.js", "charts/Donut.js", "charts/ChartFrame.js"]) {
      expect(readFileSync(join(DIST, file), "utf8").startsWith('"use client";'), file).toBe(true);
    }
  });

  it("ships the stylesheets in cascade order", () => {
    const styles = readFileSync(join(DIST, "styles.css"), "utf8");
    const tokens = styles.indexOf("--control-height:");
    const base = styles.indexOf(".tr-visually-hidden");
    const components = styles.indexOf(".tr-button {");
    expect(tokens).toBeGreaterThan(-1);
    expect(tokens).toBeLessThan(base);
    expect(base).toBeLessThan(components);
    expect(readdirSync(join(DIST, "themes")).sort()).toEqual(["balaio.css", "prosa.css", "vintem.css"]);
    expect(existsSync(join(DIST, "tokens.css"))).toBe(true);
  });
});
