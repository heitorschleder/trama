// Renders from the installed package in plain Node (no bundler) and resolves every stylesheet export.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { LineChart, StatusBadge, SubmitButton } from "@heitorschleder/trama";

const html = renderToString(createElement("form", null, createElement(SubmitButton, { pendingLabel: "Saving…" }, "Save"), createElement(StatusBadge, { label: "Paid", tone: "success" })));
if (!html.includes('class="tr-badge tr-badge--success"') || !html.includes(">Save</button>") || !/<svg[^>]*tr-icon/.test(html)) {
  throw new Error(`unexpected markup: ${html}`);
}
// Charts render on the server at their fallback width, then measure themselves in the browser.
const chart = renderToString(createElement(LineChart, { title: "Volume", labels: ["1 Dec", "2 Dec"], series: [{ name: "Volume", values: [100, 250] }] }));
if (!chart.includes('class="tr-chart__line"') || chart.includes("NaN")) throw new Error(`unexpected chart markup: ${chart}`);
for (const path of ["styles.css", "tokens.css", "themes/vintem.css", "themes/balaio.css", "themes/prosa.css"]) {
  const file = fileURLToPath(import.meta.resolve(`@heitorschleder/trama/${path}`));
  if (!existsSync(file)) throw new Error(`missing stylesheet in the tarball: ${path}`);
}
console.log("pack smoke: ok");
