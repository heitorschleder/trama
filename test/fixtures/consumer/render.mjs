// Renders from the installed package in plain Node (no bundler) and resolves every stylesheet export.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { StatusBadge, SubmitButton } from "@heitorschleder/trama";

const html = renderToString(createElement("form", null, createElement(SubmitButton, { pendingLabel: "Saving…" }, "Save"), createElement(StatusBadge, { label: "Paid", tone: "success" })));
if (!html.includes('class="tr-badge tr-badge--success"') || !html.includes(">Save</button>") || !/<svg[^>]*tr-icon/.test(html)) {
  throw new Error(`unexpected markup: ${html}`);
}
for (const path of ["styles.css", "tokens.css", "themes/vintem.css", "themes/balaio.css", "themes/prosa.css"]) {
  const file = fileURLToPath(import.meta.resolve(`@heitorschleder/trama/${path}`));
  if (!existsSync(file)) throw new Error(`missing stylesheet in the tarball: ${path}`);
}
console.log("pack smoke: ok");
