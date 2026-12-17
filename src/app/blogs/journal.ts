import { cache } from "react";
import { adminGraphql } from "@/lib/shopify/admin";
import { getShopifyArticles, stripArticleHtml, type ShopifyArticle } from "@/lib/shopify/blogs";

type DraftArticleNode = {
  id: string;
  title: string;
  handle: string;
  body: string | null;
  summary: string | null;
  createdAt: string;
  publishedAt: string | null;
  isPublished: boolean;
  image: ShopifyArticle["image"];
  author: { name: string } | null;
  tags: string[];
};

type AdminBlogNode = {
  handle: string;
  title: string;
  articles: { nodes: DraftArticleNode[] };
};

const DEV_DRAFTS_QUERY = `
  query DevDraftArticles {
    blogs(first: 10) {
      nodes {
        handle
        title
        articles(first: 15, reverse: true) {
          nodes {
            id
            title
            handle
            createdAt
            publishedAt
            isPublished
            body
            summary
            tags
            author { name }
            image { url altText }
          }
        }
      }
    }
  }
`;

// Unpublished Shopify blog drafts are previewable only in development, never in production or sitemap.
export const journal = cache(async (): Promise<ShopifyArticle[]> => {
  const published = await getShopifyArticles();
  if (process.env.NODE_ENV !== "development") return published;

  try {
    const data = await adminGraphql<{ blogs: { nodes: AdminBlogNode[] } }>(DEV_DRAFTS_QUERY, {});
    const seenHandles = new Set(published.map((a) => a.handle));
    const drafts: ShopifyArticle[] = [];

    for (const blog of data?.blogs?.nodes ?? []) {
      for (const art of blog?.articles?.nodes ?? []) {
        if (!art.isPublished && art.handle && !seenHandles.has(art.handle)) {
          seenHandles.add(art.handle);
          const bodyHtml = art.body ?? "";
          const cleanSummary = stripArticleHtml(art.summary, 220) || stripArticleHtml(bodyHtml, 180);
          drafts.push({
            id: art.id,
            handle: art.handle,
            title: art.title,
            contentHtml: bodyHtml,
            excerpt: cleanSummary,
            publishedAt: art.publishedAt || art.createdAt,
            image: art.image,
            blogHandle: blog.handle,
            blogTitle: blog.title,
            authorV2: art.author,
            tags: art.tags ?? [],
            draft: true,
          });
        }
      }
    }

    return [...drafts, ...published].sort(
      (a, b) => (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0)
    );
  } catch {
    console.warn("Shopify journal preview unavailable");
    return published;
  }
});

export const findStory = async (handle: string) => (await journal()).find((a) => a.handle === handle);
