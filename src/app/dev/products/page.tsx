import { readFile } from "node:fs/promises";
import path from "node:path";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type ShopifyVariant = { sku: string | null; price: string; title: string; inventoryQuantity: number | null };
type ShopifyProduct = {
  id: string;
  handle: string;
  title: string;
  status: "ACTIVE" | "DRAFT" | "ARCHIVED";
  vendor: string;
  productType: string;
  tags: string[];
  descriptionHtml: string;
  seo: { title: string | null; description: string | null };
  totalInventory: number;
  onlineStoreUrl: string | null;
  featuredImage: { url: string; altText: string | null } | null;
  media: { nodes: { id?: string; alt?: string | null; image?: { url: string; altText: string | null; width?: number; height?: number } }[] };
  variants: { nodes: ShopifyVariant[] };
};
type PullFile = { store: string; pulledAt: string; products: ShopifyProduct[] };

/** Developer-only view of the products pulled from Shopify (see `npm run pull:products`). */
export default async function DevProductsPage() {
  if (process.env.NODE_ENV === "production") notFound();

  let data: PullFile;
  try {
    const raw = await readFile(path.join(process.cwd(), "data", "shopify-products.json"), "utf8");
    data = JSON.parse(raw) as PullFile;
  } catch {
    return (
      <main className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-serif text-3xl">Shopify products</h1>
        <p className="mt-4">
          No data yet. Run <code>npm run pull:products</code> first.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="font-serif text-3xl">Shopify products</h1>
      <p className="mt-2 text-sm opacity-70">
        Store {data.store} · pulled {new Date(data.pulledAt).toLocaleString("en-IN")} · {data.products.length} products
      </p>

      <div className="mt-8 space-y-6">
        {data.products.map((p) => {
          const v = p.variants.nodes[0];
          return (
            <article key={p.id} className="grid gap-6 rounded-xl border border-[#C9C4B5] bg-[#F5F3E9] p-6 md:grid-cols-[160px_1fr]">
              {p.media?.nodes.some((m) => m.image) ? (
                <div className="grid grid-cols-2 gap-2 md:w-[160px] md:grid-cols-1">
                  {p.media.nodes.filter((m) => m.image).map((m, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={m.id ?? i} src={m.image!.url} alt={m.image!.altText ?? ""} className="h-40 w-40 rounded-lg object-cover" />
                  ))}
                </div>
              ) : p.featuredImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.featuredImage.url} alt={p.featuredImage.altText ?? ""} className="h-40 w-40 rounded-lg object-cover" />
              ) : (
                <div className="flex h-40 w-40 items-center justify-center rounded-lg bg-[#E6E2D3] text-sm opacity-60">No image</div>
              )}

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-serif text-2xl">{p.title}</h2>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      p.status === "ACTIVE" ? "bg-[#DDEBD0] text-[#1F4D12]" : "bg-[#E6E2D3] text-[#5A4B1E]"
                    }`}
                  >
                    {p.status}
                  </span>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
                  <div><dt className="opacity-60">Price</dt><dd>{v ? `₹${Number(v.price).toLocaleString("en-IN")}` : "—"}</dd></div>
                  <div><dt className="opacity-60">SKU</dt><dd>{v?.sku || "—"}</dd></div>
                  <div><dt className="opacity-60">Stock</dt><dd>{p.totalInventory}</dd></div>
                  <div><dt className="opacity-60">Handle</dt><dd className="break-all">{p.handle}</dd></div>
                </dl>

                {p.seo.title || p.seo.description ? (
                  <div className="mt-4 text-sm">
                    <p className="opacity-60">SEO</p>
                    <p className="font-medium">{p.seo.title || "—"}</p>
                    <p>{p.seo.description || "—"}</p>
                  </div>
                ) : null}

                {p.tags.length > 0 && (
                  <p className="mt-4 text-sm">
                    <span className="opacity-60">Tags: </span>
                    {p.tags.join(", ")}
                  </p>
                )}

                {p.descriptionHtml && (
                  <details className="mt-4 text-sm">
                    <summary className="cursor-pointer">Description</summary>
                    {/* Content comes from the store's own product description, not from visitors. */}
                    <div className="prose prose-sm mt-2 max-w-none" dangerouslySetInnerHTML={{ __html: p.descriptionHtml }} />
                  </details>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
