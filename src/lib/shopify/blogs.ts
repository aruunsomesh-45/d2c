export interface ShopifyArticle {
  draft?: boolean;
  authorV2?: { name: string } | null;
  tags?: string[];
  id: string;
  handle: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  publishedAt: string;
  image?: {
    url: string;
    altText?: string | null;
  } | null;
  blogHandle: string;
  blogTitle: string;
}

export function stripArticleHtml(html: string | null | undefined, maxLength = 160): string {
  const plain = (html ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!plain || plain.length <= maxLength) return plain;
  return plain.slice(0, maxLength - 1).trimEnd() + "…";
}

const BLOGS_QUERY = `
  query GetBlogs {
    blogs(first: 10) {
      edges {
        node {
          handle
          title
          articles(first: 50, sortKey: PUBLISHED_AT, reverse: true) {
            edges {
              node {
                id
                handle
                title
                excerpt
                authorV2 { name }
                tags
                contentHtml
                publishedAt
                image {
                  url
                  altText
                }
              }
            }
          }
        }
      }
    }
  }
`;

async function fetchShopifyArticles(): Promise<ShopifyArticle[]> {
  const domain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
  const token = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN;
  const version = process.env.NEXT_PUBLIC_SHOPIFY_API_VERSION || "2025-01";
  if (!domain || !token) return [];

  try {
    const res = await fetch(`https://${domain}/api/${version}/graphql.json`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": token,
      },
      body: JSON.stringify({ query: BLOGS_QUERY }),
      next: { revalidate: 60, tags: ["shopify-blogs"] },
    });
    if (!res.ok) {
      console.warn(`Shopify Storefront blogs HTTP error: ${res.status}`);
      return [];
    }
    const json = await res.json();
    if (Array.isArray(json?.errors) && json.errors.length > 0) {
      console.warn("Shopify Storefront blogs GraphQL errors:", json.errors.map((e: { message?: string }) => e?.message).join("; "));
      return [];
    }
    const blogs = json?.data?.blogs?.edges ?? [];
    const articles: ShopifyArticle[] = [];
    for (const b of blogs) {
      const blogNode = b?.node;
      for (const a of blogNode?.articles?.edges ?? []) {
        if (a?.node) {
          articles.push({
            ...a.node,
            excerpt: (a.node.excerpt ?? "").trim() || stripArticleHtml(a.node.contentHtml, 180),
            contentHtml: a.node.contentHtml ?? "",
            blogHandle: blogNode.handle,
            blogTitle: blogNode.title,
          });
        }
      }
    }
    return articles;
  } catch (err) {
    console.warn("Shopify blogs fetch failed:", err instanceof Error ? err.message : err);
    return [];
  }
}

export async function getShopifyArticleByHandle(handle: string): Promise<ShopifyArticle | null> {
  const articles = await getShopifyArticles();
  return articles.find((a) => a.handle === handle) ?? null;
}

export async function getShopifyArticles(): Promise<ShopifyArticle[]> {
  const articles = await fetchShopifyArticles();
  return articles.sort((a, b) => (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0));
}
