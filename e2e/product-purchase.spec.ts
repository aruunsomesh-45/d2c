import { expect, test } from "@playwright/test";

const handles = ["diet-coke-mirror", "instagram-custom-mirror", "custom-quote-convex-mirror",
  "the-weeknd-artist-edition-convex-mirror", "sabrina-carpenter-artist-edition-convex-mirror",
  "classic-convex-mirror", "bts-artist-edition-convex-mirror"];

test("product reviews and shared purchase bar", async ({ page }) => {
  test.setTimeout(200000);
  await page.addLocatorHandler(page.getByRole("button", { name: "Close modal" }), async button => button.click());
  const bar = page.getByRole("complementary", { name: "Quick purchase" });
  const reviews = page.locator("#reviews");
  for (const handle of handles) {
    await page.goto("/products/" + handle, { waitUntil: "domcontentloaded" });
    await expect(reviews.locator("figure").first()).toBeVisible();
    await expect(reviews.getByText(/Reviews of other Artist Edition mirrors/)).toHaveCount(handle.startsWith("bts-") ? 1 : 0);
    await expect(bar).toHaveCount(0);
    await expect(async () => {
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await expect(bar).toBeVisible({ timeout: 1500 });
    }).toPass({ timeout: 18000 });
    await expect(bar.getByRole("button", { name: "Checkout" })).toBeEnabled();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
    if (handle === "instagram-custom-mirror") {
      await bar.getByText("Checkout").click();
      await expect(page.getByText("Click Generate Mirror to save your design first.")).toBeVisible();
      expect(await page.evaluate(() => localStorage.getItem("juztmirrors_cart"))).toBe("[]");
    }
  }
  await bar.getByLabel("Increase quantity").click();
  await expect(bar.locator("output")).toHaveText("2");
  await bar.getByText("Add to cart").click();
  await expect(page.getByText("PROCEED TO CHECKOUT", { exact: true })).toBeVisible();
  const cart = () => page.evaluate(() => JSON.parse(localStorage.getItem("juztmirrors_cart") || "[]"));
  expect(await cart()).toMatchObject([{ handle: handles[6], quantity: 2 }]);
  await page.goto("/products/diet-coke-mirror", { waitUntil: "domcontentloaded" });
  await expect(async () => {
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(bar).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 18000 });
  await bar.getByText("Checkout").click();
  await expect(page).toHaveURL(/\/checkout/);
  expect(await cart()).toMatchObject([{ handle: handles[6], quantity: 2 }, { handle: handles[0], quantity: 1 }]);
});
