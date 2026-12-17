import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getShopifyArticleByHandle, getShopifyArticles, stripArticleHtml } from "@/lib/shopify/blogs";
import { findStory, journal } from "@/app/blogs/journal";

vi.mock("@/lib/shopify/admin", () => ({
  adminGraphql: vi.fn(),
}));
import { adminGraphql } from "@/lib/shopify/admin";

beforeEach(() => {
  vi.restoreAllMocks();
  vi.mocked(adminGraphql).mockReset();
  process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN = "example-test.myshopify.com";
  process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN = "sf-test-token";
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Shopify blogs Storefront integration", () => {
  it("fetches published articles across blogs sorted newest-first and derives fallback excerpts", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          data: {
            blogs: {
              edges: [
                {
                  node: {
                    handle: "news",
                    title: "News",
                    articles: {
                      edges: [
                        {
                          node: {
                            id: "gid://shopify/Article/1",
                            handle: "older-story",
                            title: "Older Story",
                            excerpt: "",
                            contentHtml: "<p>First <strong>studio</strong> paragraph here.</p>",
                            publishedAt: "2026-01-10T10:00:00Z",
                            tags: ["Design"],
                            authorV2: { name: "JuztMirrors" },
                            image: { url: "https://cdn.shopify.com/older.jpg", altText: null },
                          },
                        },
                        {
                          node: {
                            id: "gid://shopify/Article/2",
                            handle: "newer-story",
                            title: "Newer Story",
                            excerpt: "Explicit summary.",
                            contentHtml: "<p>Body text</p>",
                            publishedAt: "2026-05-01T10:00:00Z",
                            tags: [],
                            authorV2: null,
                            image: null,
                          },
                        },
                      ],
                    },
                  },
                },
              ],
            },
          },
        })
      )
    );

    const list = await getShopifyArticles();
    expect(list.map((a) => a.handle)).toEqual(["newer-story", "older-story"]);
    expect(list[1].excerpt).toBe("First studio paragraph here.");

    const found = await getShopifyArticleByHandle("older-story");
    expect(found?.title).toBe("Older Story");
    expect(found?.blogHandle).toBe("news");
  });

  it("logs GraphQL errors and recovers safely with an empty list instead of crashing", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          data: null,
          errors: [{ message: "Access denied for blogs field" }],
        })
      )
    );

    expect(await getShopifyArticles()).toEqual([]);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("GraphQL errors"),
      expect.stringContaining("Access denied")
    );
  });

  it("strips HTML safely for excerpts", () => {
    expect(stripArticleHtml("<p>Hello   <b>world</b></p>", 50)).toBe("Hello world");
    expect(stripArticleHtml(null)).toBe("");
  });
});

describe("Journal draft preview isolation", () => {
  it("shows Admin unpublished drafts in development and hides them in production", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ data: { blogs: { edges: [] } } }))
    );
    vi.mocked(adminGraphql).mockResolvedValue({
      blogs: {
        nodes: [
          {
            handle: "news",
            title: "News",
            articles: {
              nodes: [
                {
                  id: "gid://shopify/Article/999",
                  title: "Upcoming Mirror Guide",
                  handle: "upcoming-mirror-guide",
                  createdAt: "2026-12-16T10:00:00Z",
                  publishedAt: null,
                  isPublished: false,
                  body: "<p>Draft story body</p>",
                  summary: "",
                  tags: ["Studio"],
                  author: { name: "JuztMirrors" },
                  image: null,
                },
              ],
            },
          },
        ],
      },
    });

    vi.stubEnv("NODE_ENV", "production");
    expect(await getShopifyArticles()).toEqual([]);
    // Cached per request in React `cache()`, so verify adminGraphql isn't invoked in production directly:
    expect(adminGraphql).not.toHaveBeenCalled();

    vi.stubEnv("NODE_ENV", "development");
    const stories = await journal();
    expect(stories).toHaveLength(1);
    expect(stories[0]).toMatchObject({ handle: "upcoming-mirror-guide", draft: true, excerpt: "Draft story body" });
    expect((await findStory("upcoming-mirror-guide"))?.title).toBe("Upcoming Mirror Guide");
  });
});
