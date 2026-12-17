export interface ShopifyArticle {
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
  query GetArticles($after: String) {
    articles(first: 50, after: $after, sortKey: PUBLISHED_AT, reverse: true) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id handle title excerpt tags contentHtml publishedAt
        authorV2 { name }
        image { url altText }
        blog { handle title }
      }
    }
  }
`;

export async function getShopifyArticles(): Promise<ShopifyArticle[]> {
  const domain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
  const token = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN;
  const version = process.env.NEXT_PUBLIC_SHOPIFY_API_VERSION || "2026-07";
  if (!domain || !token) return [];

  const articles: ShopifyArticle[] = [];
  let after: string | null = null;
  do {
    const response: Response = await fetch(`https://${domain}/api/${version}/graphql.json`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": token,
      },
      body: JSON.stringify({ query: BLOGS_QUERY, variables: { after } }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error("Shopify articles HTTP " + response.status);
    const result = await response.json();
    const page = result.data?.articles;
    if (result.errors?.length || !page) throw new Error("Shopify articles unavailable");
    for (const { blog, ...node } of page.nodes) {
      if (!(Date.parse(node.publishedAt) <= Date.now())) continue;
      articles.push({
        ...node,
        excerpt: stripArticleHtml(node.excerpt, 500) || stripArticleHtml(node.contentHtml, 180),
        contentHtml: node.contentHtml ?? "",
        blogHandle: blog.handle,
        blogTitle: blog.title,
      });
    }
    const cursor = page.pageInfo.endCursor;
    if (!page.pageInfo.hasNextPage || !cursor || cursor === after) break;
    after = cursor;
  } while (after);
  return articles;
}

export async function getShopifyArticleByHandle(handle: string): Promise<ShopifyArticle | null> {
  const articles = await getShopifyArticles();
  return articles.find((a) => a.handle === handle) ?? null;
}
