import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("@/lib/shopify/products", () => ({
  getProducts: vi.fn(async () => [
    { handle: "classic-convex-mirror" },
    { handle: "diet-coke-mirror" },
  ]),
}));

import { absoluteUrl, DEFAULT_OG_IMAGE, SITE_URL } from "@/lib/seo/site";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

beforeEach(() => {
  delete process.env.NEXT_PUBLIC_SITE_URL;
});
afterEach(() => {
  delete process.env.NEXT_PUBLIC_SITE_URL;
});

describe("site URL helpers", () => {
  it("defaults to the production domain and strips a trailing slash", () => {
    expect(SITE_URL).toBe("https://www.juztmirrors.in");
  });

  it("builds absolute URLs for any path, with or without a leading slash", () => {
    expect(absoluteUrl("/track")).toBe(`${SITE_URL}/track`);
    expect(absoluteUrl("track")).toBe(`${SITE_URL}/track`);
  });

  it("gives the default social image as an absolute URL, so crawlers can fetch it", () => {
    expect(DEFAULT_OG_IMAGE.url.startsWith("https://")).toBe(true);
    expect(DEFAULT_OG_IMAGE.alt.length).toBeGreaterThan(0);
  });
});

import { pageMetadata } from "@/lib/seo/pages";

describe("robots.txt", () => {
  it("allows crawling of the storefront and blocks private routes", () => {
    const rules = robots().rules as unknown as Array<{ userAgent: string; allow: string; disallow: string[] }>;
    const all = rules.find((r) => r.userAgent === "*");
    expect(all).toBeDefined();
    expect(all!.allow).toBe("/");
    expect(all!.disallow).toEqual(expect.arrayContaining(["/api/", "/invoice", "/order-confirmation", "/dev/"]));
    for (const path of ["/checkout","/orders","/track"]) {
      expect(all!.disallow).not.toContain(path);
      expect(pageMetadata(path).robots).toMatchObject({index:false});
    }
  });

  it("points crawlers at the sitemap", () => {
    expect(robots().sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});

describe("sitemap.xml", () => {
  it("lists the main pages and every product", async () => {
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls).toContain(`${SITE_URL}/`);
    expect(urls).not.toContain(`${SITE_URL}/track`);
    expect(urls).toContain(`${SITE_URL}/products/classic-convex-mirror`);
    expect(urls).toContain(`${SITE_URL}/products/diet-coke-mirror`);
  });

  it("never lists private or checkout pages", async () => {
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls.some((u) => /\/(checkout|api|dev|order-confirmation)/.test(u))).toBe(false);
  });
});
