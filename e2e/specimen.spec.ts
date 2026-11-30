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
  expect(errors).toEqual([]);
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
  await expect(page.getByText("Enter an amount.", { exact: true })).toBeVisible();

  await amount.fill("20,00");
  await page.getByRole("button", { name: "Refund", exact: true }).click();
  await expect(page.getByRole("button", { name: "Refunding…" })).toBeDisabled();
  await expect(page.getByRole("status").filter({ hasText: "Nothing was sent" })).toBeVisible();
  await expect(amount).not.toHaveAttribute("aria-invalid");
});

for (const theme of ["vintem", "balaio"]) {
  for (const width of [390, 1440]) {
    test(`screenshot ${theme} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/?theme=${theme}`);
      await expect(page.getByRole("heading", { level: 1, name: "Payments" })).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, "page scrolls sideways").toBeLessThanOrEqual(0);
      await page.screenshot({ path: `docs/screenshots/${theme}-${width}.png`, fullPage: true });
    });
  }
}
