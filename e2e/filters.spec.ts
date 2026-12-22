import { test, expect } from "@playwright/test";

test("catalog labels toggle once and mobile controls stay reachable", async ({ page, isMobile }) => {
  await page.goto("/collections/all", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => localStorage.getItem("juztmirrors_cart") !== null);
  const open = page.getByRole("button", { name: /^filters/i });
  const panel = isMobile ? page.getByRole("dialog", { name: "Filter mirrors" }) : page.getByLabel("Product Filters");
  if (isMobile) await open.click();
  const total = page.getByRole("status").filter({ hasText: /of \d+ pieces?/i });
  const initial = (await total.textContent())!.trim();
  const choice = panel.locator("label").filter({ has: page.locator("input:enabled") }).first();
  const label = choice.locator("span").first();
  const count = Number((await choice.innerText()).match(/\((\d+)\)/)?.[1]);
  await label.click();
  await expect(panel.getByRole("checkbox", { checked: true })).toHaveCount(1);
  await expect(total).toHaveText(new RegExp("^" + count + " of ", "i"));
  await panel.getByRole("button", { name: /product type/i }).click();
  await panel.locator("section").last().locator("input:enabled").first().check();
  await expect(panel.getByRole("checkbox", { checked: true })).toHaveCount(2);
  if (isMobile) {
    await panel.getByRole("button", { name: /^show /i }).click();
    await expect(panel).toBeHidden();
    await open.click();
    await panel.getByLabel("Close filters").click();
    await expect(panel).toBeHidden();
    await open.click();
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
  }
  await page.getByRole("button", { name: /^reset all$/i }).click();
  await expect(total).toHaveText(initial);
  await page.locator("#catalog-sort").selectOption("price-asc");
  await expect(page.locator("#catalog-sort")).toHaveValue("price-asc");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
});

