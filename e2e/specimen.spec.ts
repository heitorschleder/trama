import { expect, test, type Page } from "@playwright/test";

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

const accent = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--color-accent").trim());

test("loads without errors and switches theme", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Payments" })).toBeVisible();
  expect(await accent(page)).toBe("#0d5c58");

  await page.getByLabel("Theme").selectOption("balaio");
  expect(await accent(page)).toBe("#8a4a10");
  await expect(page).toHaveURL(/theme=balaio/);

  await page.getByLabel("Theme").selectOption("prosa");
  expect(await accent(page)).toBe("#83325e");
  expect(errors).toEqual([]);
});

test("navigation marks the current page and icons follow the kit's scale", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Specimen navigation" });
  await expect(nav.getByRole("link", { name: "Payments" })).toHaveAttribute("aria-current", "page");
  await expect(nav.locator("[aria-current]")).toHaveCount(1);
  const sizes = await page.evaluate(() =>
    ["sm", "md", "lg", "xl"].map((size) => document.querySelector(`.tr-icon--${size}`)?.getBoundingClientRect().width),
  );
  expect(sizes).toEqual([14, 16, 20, 24]);
  await expect(page.getByRole("img", { name: "Marina Duarte" })).toHaveText("MD");
});

test("keyboard focus is visible on links, buttons and inputs", async ({ page }) => {
  await page.goto("/");
  const seen = new Set<string>();
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const style = getComputedStyle(el);
      return { tag: el.tagName, outline: style.outlineStyle, width: style.outlineWidth };
    });
    if (!focused) continue;
    seen.add(focused.tag);
    expect(focused.outline, `${focused.tag} outline`).not.toBe("none");
    expect(focused.width).toBe("2px");
  }
  expect([...seen]).toEqual(expect.arrayContaining(["A", "BUTTON", "SELECT", "DIV"]));
});

test("form shows the field error, then the pending label, then the result", async ({ page }) => {
  await page.goto("/");
  const amount = page.getByRole("textbox", { name: "Refund amount" });
  await page.getByRole("button", { name: "Refund", exact: true }).click();
  await expect(amount).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("alert").filter({ hasText: "The refund was not sent" })).toBeVisible();
  await expect(amount).toHaveAccessibleDescription(/Enter an amount\./);

  await amount.fill("12,345");
  await page.getByRole("button", { name: "Refund", exact: true }).click();
  await expect(amount).toHaveAccessibleDescription(/Enter an amount such as/);
  await expect(amount, "a failed submit keeps what the person typed").toHaveValue("12,345");

  await amount.fill("500,00");
  await page.getByRole("button", { name: "Refund", exact: true }).click();
  await expect(amount).toHaveAccessibleDescription(/only R\$ 120,00 is left/);
  await expect(amount).toHaveValue("500,00");

  await amount.fill("20,00");
  await page.getByRole("button", { name: "Refund", exact: true }).click();
  await expect(page.getByRole("button", { name: "Refunding…" })).toBeDisabled();
  await expect(page.getByRole("status").filter({ hasText: "Nothing was sent" })).toBeVisible();
  await expect(amount).not.toHaveAttribute("aria-invalid");
  await expect(page.getByRole("alert").filter({ hasText: "The refund was not sent" })).toHaveCount(0);
  await expect(amount).toHaveValue("");
});

const background = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test("dark scheme: the toggle pins it and a reload keeps it", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  expect(await background(page)).toBe("rgb(246, 247, 247)");
  await page.getByRole("radio", { name: "Dark" }).check();
  expect(await background(page)).toBe("rgb(18, 22, 22)");
  await page.reload();
  await expect(page.getByRole("radio", { name: "Dark" })).toBeChecked();
  expect(await background(page)).toBe("rgb(18, 22, 22)");
  await page.getByRole("radio", { name: "System" }).check();
  expect(await background(page)).toBe("rgb(246, 247, 247)");
});

test("dark scheme follows the OS until Light is chosen", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/?theme=balaio");
  expect(await background(page)).toBe("rgb(22, 20, 18)");
  await page.getByRole("radio", { name: "Light" }).check();
  expect(await background(page)).toBe("rgb(247, 246, 244)");
});

test("charts read their points with the keyboard and the pointer", async ({ page }) => {
  await page.goto("/");
  const plot = page.getByRole("img", { name: /^Volume per day by method/ });
  await plot.focus();
  await page.keyboard.press("ArrowRight");
  const tooltip = page.locator(".tr-chart__tooltip");
  await expect(tooltip).toContainText("16 Nov");
  await expect(tooltip).toContainText("R$ 1.820,00");
  await page.keyboard.press("End");
  await expect(tooltip).toContainText("29 Nov");
  await page.keyboard.press("Escape");
  await expect(tooltip).toHaveCount(0);

  const bars = page.getByRole("img", { name: /^Payments per day/ });
  await bars.scrollIntoViewIfNeeded();
  const box = await bars.boundingBox();
  if (!box) throw new Error("bar chart not laid out");
  await page.mouse.move(box.x + box.width - 20, box.y + box.height / 2);
  await expect(page.locator(".tr-chart__tooltip")).toContainText("29 Nov");
  await expect(page.getByRole("table", { name: "Decline reasons" })).toBeAttached();
});

for (const scheme of ["light", "dark"] as const) {
for (const theme of ["vintem", "balaio", "prosa"]) {
  for (const width of [390, 1440]) {
    test(`screenshot ${theme} ${scheme} at ${width}px`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/?theme=${theme}`);
      await expect(page.getByRole("heading", { level: 1, name: "Payments" })).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, "page scrolls sideways").toBeLessThanOrEqual(0);
      // Screenshots for the README are refreshed on request only, so a plain run leaves the tree clean.
      const name = scheme === "light" ? `${theme}-${width}` : `${theme}-dark-${width}`;
      if (process.env.SCREENSHOTS) await page.screenshot({ path: `docs/screenshots/${name}.png`, fullPage: true });
    });
  }
}
}
