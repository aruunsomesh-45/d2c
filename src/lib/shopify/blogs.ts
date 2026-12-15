export interface ShopifyArticle {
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

const BLOGS_QUERY = `
  query GetBlogs {
    blogs(first: 5) {
      edges {
        node {
          handle
          title
          articles(first: 20, sortKey: PUBLISHED_AT, reverse: true) {
            edges {
              node {
                id
                handle
                title
                excerpt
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

export async function getShopifyArticles(): Promise<ShopifyArticle[]> {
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
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    const blogs = json?.data?.blogs?.edges ?? [];
    const articles: ShopifyArticle[] = [];
    for (const b of blogs) {
      const blogNode = b?.node;
      for (const a of blogNode?.articles?.edges ?? []) {
        if (a?.node) {
          articles.push({
            ...a.node,
            blogHandle: blogNode.handle,
            blogTitle: blogNode.title,
          });
        }
      }
    }
    return articles;
  } catch {
    return [];
  }
}

export async function getShopifyArticleByHandle(handle: string): Promise<ShopifyArticle | null> {
  const articles = await getShopifyArticles();
  return articles.find((a) => a.handle === handle) ?? null;
}
