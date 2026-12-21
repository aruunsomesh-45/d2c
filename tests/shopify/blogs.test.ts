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
  const post = { blog: {handle:"news", title:"News"}, publishedAt:"2025-01-01", title:"Older Story",
    handle:"older-story", contentHtml:"<p>First studio paragraph here.</p>" };
  it("paginates newest-first and derives fallback excerpts", async () => {
    vi.stubGlobal("fetch",vi.fn(async (_url, options) => {
      const first = !JSON.parse(options.body).variables.after;
      return Response.json({data:{articles:{
        nodes:first ? [{...post,handle:"newer-story",publishedAt:"2025-02-01"}] : [post],
        pageInfo:{hasNextPage:first,endCursor:"next"}
      }}});
    }));
    const list=await getShopifyArticles();
    expect(list.map(a=>a.handle)).toEqual(["newer-story","older-story"]);
    expect(list[1].excerpt).toBe("First studio paragraph here.");
    expect(await getShopifyArticleByHandle("older-story")).toMatchObject({title:"Older Story",blogHandle:"news"});
  });

  it("reports GraphQL failure without falling back to private drafts", async () => {
    vi.stubGlobal("fetch",vi.fn(async()=>Response.json({errors:[{message:"denied"}]})));
    await expect(getShopifyArticles()).rejects.toThrow("Shopify articles unavailable");
    expect(adminGraphql).not.toHaveBeenCalled();
  });

  it("strips HTML safely for excerpts", () => {
    expect(stripArticleHtml("<p>Hello   <b>world</b></p>",50)).toBe("Hello world");
    expect(stripArticleHtml(null)).toBe("");
  });

  it.each(["development","production"])("keeps drafts and scheduled posts hidden in %s",async mode=>{
    vi.stubEnv("NODE_ENV",mode);
    vi.stubGlobal("fetch",vi.fn(async()=>Response.json({data:{articles:{
      nodes:[{...post,publishedAt:null},{...post,publishedAt:"2099-01-01"}],pageInfo:{hasNextPage:false}
    }}})));
    expect(await journal()).toEqual([]);
    expect(await findStory(post.handle)).toBeUndefined();
    expect(adminGraphql).not.toHaveBeenCalled();
  });
});
