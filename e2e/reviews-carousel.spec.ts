import { expect, test } from "@playwright/test";

test("review carousel follows product, navigation and swipe position", async ({ page }) => {
  await page.addLocatorHandler(page.getByRole("button", { name: "Close modal" }), async button => button.click());
  await page.goto("/products/diet-coke-mirror", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => localStorage.getItem("juztmirrors_cart") !== null);
  const section = page.locator("#reviews");
  const next = section.getByRole("button", { name: "Next review" });
  const prev = section.getByRole("button", { name: "Previous review" });
  const rail = section.locator("div[tabindex='0']");
  const counter = section.locator("[aria-live]");
  const count = await section.locator("figure").count();
  expect(count).toBeGreaterThan(1);
  await section.evaluate(el => el.scrollIntoView({ block: "center" }));
  await next.click();
  await expect(counter).toContainText("2 /");
  await expect(section.locator("figure").nth(1)).toBeInViewport({ ratio: 0.75 });
  await prev.click();
  await expect(counter).toContainText("1 /");
  await prev.click();
  await expect(counter).toContainText(count + " /");
  await next.press("ArrowRight");
  await expect(counter).toContainText("1 /");
  await rail.evaluate(el => el.scrollTo({left: el.clientWidth, behavior: "instant"}));
  await expect(counter).toContainText("2 /");
  await page.goto("/products/instagram-custom-mirror", { waitUntil: "domcontentloaded" });
  await expect(section.locator("figure").first()).toBeVisible();
  if (await section.locator("figure").count() === 1) await expect(next).toHaveCount(0);
});
