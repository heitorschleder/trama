// Copies the stylesheets into dist/. styles.css is tokens + base + components, in cascade order,
// so an app needs one import; tokens.css and themes/ are also shipped on their own.
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const src = join(import.meta.dirname, "../src/styles");
const dist = join(import.meta.dirname, "../dist");

mkdirSync(join(dist, "themes"), { recursive: true });
const parts = ["tokens.css", "base.css", "components.css"].map((file) => readFileSync(join(src, file), "utf8"));
writeFileSync(join(dist, "styles.css"), parts.join("\n"));
copyFileSync(join(src, "tokens.css"), join(dist, "tokens.css"));
for (const theme of readdirSync(join(src, "themes"))) {
  copyFileSync(join(src, "themes", theme), join(dist, "themes", theme));
}
console.log("css copied to dist/");
