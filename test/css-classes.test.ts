import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(import.meta.dirname, "../src");
const css = ["styles/base.css", "styles/components.css"].map((f) => readFileSync(join(SRC, f), "utf8")).join("\n");
const defined = new Set([...css.matchAll(/\.(tr-[A-Za-z0-9_-]+)/g)].map((m) => m[1]));

describe("component class names", () => {
  const components = ["components", "charts"].flatMap((dir) => readdirSync(join(SRC, dir)).filter((f) => f.endsWith(".tsx")).map((f) => `${dir}/${f}`));
  it.each(components)("%s only uses tr- classes the stylesheets define", (file) => {
    const source = readFileSync(join(SRC, file), "utf8");
    const used = [...source.matchAll(/tr-[A-Za-z0-9_-]+/g)].map((m) => m[0].replace(/--$/, ""));
    const missing = used.filter((name) => !name.endsWith("-") && !defined.has(name) && !name.startsWith("tr-badge--") && !name.startsWith("tr-notice--") && !name.startsWith("tr-button--") && !name.startsWith("tr-icon--") && !name.startsWith("tr-stat__delta--") && !name.startsWith("tr-avatar--"));
    expect(missing).toEqual([]);
  });

  it("defines a style for every tone and variant", () => {
    for (const name of ["success", "warning", "danger", "info", "neutral"]) expect(defined.has(`tr-badge--${name}`)).toBe(true);
    for (const name of ["error", "success", "info"]) expect(defined.has(`tr-notice--${name}`)).toBe(true);
    for (const name of ["primary", "secondary", "danger", "dangerSolid"]) expect(defined.has(`tr-button--${name}`)).toBe(true);
    for (const name of ["sm", "md", "lg", "xl"]) expect(defined.has(`tr-icon--${name}`)).toBe(true);
    for (const name of ["sm", "md", "lg"]) expect(defined.has(`tr-avatar--${name}`)).toBe(true);
    for (const name of ["positive", "negative", "neutral"]) expect(defined.has(`tr-stat__delta--${name}`)).toBe(true);
  });
});
