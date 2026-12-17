import { afterEach, beforeEach, expect, it, vi } from "vitest";

const fetchMock = vi.fn<typeof fetch>();
const token = "storefront-fixture-token";
const product = {
  id: "gid://shopify/Product/8", handle: "fixture-mirror", title: "Fixture Mirror", description: "Mirror",
  images: { edges: [{ node: { url: "/fixture.jpg", altText: "" } }] }, variants: { edges: [] },
  priceRange: { minVariantPrice: { amount: "99.50", currencyCode: "INR" } }, tags: [" PREORDER "], availableForSale: true,
};
const cart = { id: "gid://shopify/Cart/1?key=fixture-scoped-key" };
const respond = (data: unknown) => Response.json({ data });

beforeEach(() => {
  vi.resetModules();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN", "fixtures.myshopify.com");
  vi.stubEnv("NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN", token);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it("sends a scoped Storefront token and distinguishes HTTP failures from missing credentials", async () => {
  const { shopifyFetch } = await import("@/lib/shopify/client");
  fetchMock.mockResolvedValueOnce(respond({ shop: { name: "Fixture Shop" } }));
  await expect(shopifyFetch({ query: "query { shop { name } }", revalidate: 12 }))
    .resolves.toEqual({ data: { shop: { name: "Fixture Shop" } } });
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toMatch(/^https:\/\/fixtures\.myshopify\.com\/api\/.+\/graphql\.json$/);
  expect(init).toMatchObject({ cache: "force-cache", next: { revalidate: 12 } });
  const headers = new Headers(init?.headers);
  expect(headers.get("X-Shopify-Storefront-Access-Token")).toBe(token);
  expect(headers.has("X-Shopify-Access-Token")).toBe(false);
  expect(init?.body).not.toContain(token);
  fetchMock.mockResolvedValueOnce(new Response(token, { status: 429 }));
  await expect(shopifyFetch({ query: "" })).rejects.toThrow(/^Shopify GraphQL HTTP error: 429/);
  vi.stubEnv("NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN", undefined);
  vi.resetModules();
  const unconfigured = await import("@/lib/shopify/client");
  await expect(unconfigured.shopifyFetch({ query: "" })).rejects.toThrow(/is not set/);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

it("creates carts and adds lines using the provided scoped cart ID, and handles missing carts and upstream failures", async () => {
  const { createShopifyCart, addLinesToShopifyCart } = await import("@/lib/shopify/cart");
  const lines = [{ merchandiseId: "gid://shopify/ProductVariant/8", quantity: 2 }];
  fetchMock.mockResolvedValueOnce(respond({ cartCreate: { cart } }));
  fetchMock.mockResolvedValueOnce(respond({ cartLinesAdd: { cart } }));
  await expect(createShopifyCart(lines)).resolves.toEqual(cart);
  await expect(addLinesToShopifyCart(cart.id, lines)).resolves.toEqual(cart);
  expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body)).variables).toEqual({ input: { lines } });
  expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body)).variables).toEqual({ cartId: cart.id, lines });
  expect(fetchMock.mock.calls[1][1]?.cache).toBe("no-store");
  fetchMock.mockResolvedValueOnce(respond({ cartLinesAdd: { cart: null } }));
  await expect(addLinesToShopifyCart("", [])).resolves.toBeNull();
  fetchMock.mockRejectedValueOnce(new Error("network"));
  await expect(addLinesToShopifyCart(cart.id, lines)).resolves.toBeNull();
  fetchMock.mockResolvedValueOnce(respond({ cartCreate: { cart: null, userErrors: [{ message: "Invalid lines" }] } }));
  await expect(createShopifyCart([])).resolves.toBeNull();
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 503 }));
  await expect(createShopifyCart(lines)).resolves.toBeNull();
});

it("trusts Shopify discount eligibility and totals, with a safe empty-cart response", async () => {
  const { applyCartDiscount } = await import("@/lib/shopify/cart");
  const discounted = { cost: { subtotalAmount: { amount: "100.25" }, totalAmount: { amount: "90.25" } },
    discountCodes: [{ code: "MIRROR10", applicable: true }] };
  fetchMock.mockResolvedValueOnce(respond({ cartDiscountCodesUpdate: { cart: discounted } }));
  await expect(applyCartDiscount(cart.id, "mirror10")).resolves.toEqual({
    applicable: true, subtotalPaise: 10025, totalPaise: 9025, message: "Discount applied.",
  });
  fetchMock.mockResolvedValueOnce(respond({ cartDiscountCodesUpdate: { cart: discounted, userErrors: [{ message: "Expired" }] } }));
  await expect(applyCartDiscount(cart.id, "mirror10")).resolves.toMatchObject({ applicable: false, message: "Expired" });
  fetchMock.mockResolvedValueOnce(respond({ cartDiscountCodesUpdate: { cart: null } }));
  await expect(applyCartDiscount("", "")).resolves.toMatchObject({ applicable: false, subtotalPaise: 0, totalPaise: 0 });
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 503 }));
  await expect(applyCartDiscount(cart.id, "mirror10")).rejects.toThrow(/503/);
});

it("loads published catalog products and collection metadata and filters out frontpage", async () => {
  const { getProducts, getProductByHandle, getCollections, getCollectionProducts } = await import("@/lib/shopify/products");
  const products = { edges: [{ node: product }] };
  const collection = { handle: "wall-mirrors", title: "Wall Mirrors", description: "Shop", image: null };
  fetchMock.mockResolvedValueOnce(respond({ products }));
  await expect(getProducts(1)).resolves.toEqual([product]);
  expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body)).variables).toEqual({ first: 1 });
  fetchMock.mockResolvedValueOnce(respond({ product }));
  await expect(getProductByHandle(product.handle)).resolves.toEqual(product);
  fetchMock.mockResolvedValueOnce(respond({ collections: { edges: [{ node: collection }, { node: { handle: "frontpage" } }] } }));
  await expect(getCollections()).resolves.toEqual([collection]);
  fetchMock.mockResolvedValueOnce(respond({ collection: { ...collection, products } }));
  await expect(getCollectionProducts(collection.handle)).resolves.toEqual({ title: "Wall Mirrors", description: "Shop", image: null, products: [product] });
});

it("returns the appropriate empty catalog results on missing records and provider failure", async () => {
  const { getProducts, getProductByHandle, getCollections, getCollectionProducts } = await import("@/lib/shopify/products");
  fetchMock.mockImplementation(async () => respond({}));
  await expect(getProductByHandle("")).resolves.toBeNull();
  await expect(getProducts(0)).resolves.toEqual([]);
  await expect(getCollections(0)).resolves.toEqual([]);
  await expect(getCollectionProducts("missing-collection")).resolves.toEqual({
    title: "Missing Collection", description: "", image: null, products: [],
  });
  fetchMock.mockImplementation(async () => new Response(null, { status: 503 }));
  await expect(getProducts()).resolves.toEqual([]);
  await expect(getProductByHandle(product.handle)).resolves.toBeNull();
  await expect(getCollections()).resolves.toEqual([]);
  await expect(getCollectionProducts("")).resolves.toMatchObject({ title: "", products: [] });
});

it("shows Shopify edits on a product with local editorial copy", async () => {
  const { getEditorialProduct } = await import("@/lib/products/editorialService");
  const edited = { ...product, handle: "diet-coke-mirror", title: "New title", description: "New finish",
    images: { edges: [{ node: { url: "/updated.jpg", altText: "New photo" } }] } };
  fetchMock.mockResolvedValueOnce(respond({ products: { edges: [{ node: edited }] } }));
  expect(await getEditorialProduct(edited.handle)).toMatchObject({
    title: edited.title, shortDescription: edited.description, description: edited.description,
    mainImage: { url: "/updated.jpg" }, sellingPrice: 99.5,
  });
  expect(fetchMock.mock.calls[0][1]?.cache).toBe("no-store");
});

it("builds editorial product details from the catalog, fills image slots, and handles missing products", async () => {
  const { getEditorialProduct } = await import("@/lib/products/editorialService");
  fetchMock.mockResolvedValueOnce(respond({ products: { edges: [{ node: product }] } }));
  const editorial = await getEditorialProduct("8");
  expect(editorial).toMatchObject({ title: product.title, sellingPrice: 99.5, isPreorder: true, sizes: [], relatedProducts: [] });
  expect(editorial?.images).toHaveLength(5);
  expect(editorial?.images[1]).toMatchObject({ url: "/fixture.jpg", zoom: 1.25 });
  fetchMock.mockResolvedValueOnce(respond({ products: { edges: [] } }));
  fetchMock.mockResolvedValueOnce(respond({ product: { ...product, images: { edges: [] } } }));
  await expect(getEditorialProduct(product.handle)).resolves.toMatchObject({
    images: expect.arrayContaining([expect.objectContaining({ altText: "Fixture Mirror editorial detail 1" })]),
  });
  fetchMock.mockImplementation(async () => new Response(null, { status: 503 }));
  await expect(getEditorialProduct("")).resolves.toBeNull();
});

it("retries an interrupted read once without caching or replaying cart additions", async () => {
  const { shopifyFetch } = await import("@/lib/shopify/client");
  const reset = new TypeError("fetch failed", { cause: { code: "ECONNRESET" } });
  fetchMock.mockRejectedValueOnce(reset).mockResolvedValueOnce(respond({ cart }));
  await expect(shopifyFetch({ query: "query cartForOrder { cart { id } }", cache: "no-store" }))
    .resolves.toEqual({ data: { cart } });
  expect(fetchMock.mock.calls[0][1]).not.toHaveProperty("next");
  fetchMock.mockRejectedValueOnce(reset);
  await expect(shopifyFetch({ query: "mutation cartLinesAdd { cartLinesAdd { cart { id } } }" })).rejects.toBe(reset);
  expect(fetchMock).toHaveBeenCalledTimes(3);
});

it("keeps the live Classic Convex template out of the intro and metadata", async () => {
  const { getEditorialProduct } = await import("@/lib/products/editorialService");
  const edited = { ...product, handle: "classic-convex-mirror",
    description: 'it more of your room into one selfie. The Classic is a 12-inch convex mirror with a slim black rim, sized for the wall above your desk. Product details Collection: The Originals SKU: JZM-CVX-12 In the box: 1 mirror Dimensions and material 12 in diameter' };
  fetchMock.mockResolvedValueOnce(respond({products:{edges:[{node:edited}]}}));
  const item = await getEditorialProduct(edited.handle);
  expect(item?.shortDescription).toBe("Fit more of your room into one selfie.");
  expect(item?.designStory).toContain("slim black rim");
  expect(item?.metaDescription).not.toContain("Product details");
  expect(item?.inTheBox).toHaveLength(2);
});
