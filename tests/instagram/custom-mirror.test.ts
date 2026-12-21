import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { computeMirrorCropLayout } from "@/lib/instagram/crop";
import {
  createDesignAccessToken,
  createProxyMediaToken,
  isSignedDesignUrlValid,
  verifyDesignAccessToken,
  verifyProxyMediaToken,
} from "@/lib/instagram/signing";
import {
  inspectRasterImageMagicBytes,
  isApprovedInstagramCdnUrl,
  parseInstagramUrl,
} from "@/lib/instagram/url";
import { buildShopifyOrderInput } from "@/lib/shopify/orders";
import { POST as resolvePost } from "@/app/api/custom-mirror/resolve/route";
import { GET as getMediaImage } from "@/app/api/custom-mirror/image/route";
import { POST as saveDesign } from "@/app/api/custom-mirror/design/route";
import { GET as getDesign } from "@/app/api/custom-mirror/design/[designId]/route";

vi.mock("@/lib/shopify/cart", () => ({
  createShopifyCart: vi.fn(),
  fetchCartForOrder: vi.fn(),
  applyCartDiscount: vi.fn(),
}));
import { createShopifyCart, fetchCartForOrder } from "@/lib/shopify/cart";
import { POST as createRazorpayOrderRoute } from "@/app/api/razorpay/order/route";

const TEST_WORKER_URL = "http://127.0.0.1:8787";
const TEST_WORKER_SECRET = "worker-shared-secret-minimum-32-chars!";
const TEST_SIGNING_SECRET = "design-signing-secret-minimum-32-chars!";

beforeEach(() => {
  vi.stubEnv("MIRROR_STORAGE", "worker");
  process.env.INSTAFIX_WORKER_URL = TEST_WORKER_URL;
  process.env.INSTAFIX_WORKER_SECRET = TEST_WORKER_SECRET;
  process.env.INSTAFIX_DESIGN_SIGNING_SECRET = TEST_SIGNING_SECRET;
  process.env.RAZORPAY_KEY_ID = "rzp_test_123";
  process.env.RAZORPAY_KEY_SECRET = "rzp_secret_123";
  vi.mocked(createShopifyCart).mockReset();
  vi.mocked(fetchCartForOrder).mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Instagram URL validation & CDN security", () => {
  it("parses post, carousel img_index, reel, and share URLs and rejects invalid inputs", () => {
    expect(parseInstagramUrl("https://www.instagram.com/p/C8TestPost1/?img_index=3")).toMatchObject({
      ok: true,
      kind: "p",
      postID: "C8TestPost1",
      imgIndex: 3,
    });
    expect(parseInstagramUrl("https://instagram.com/reel/D9ReelCode1/")).toMatchObject({
      ok: true,
      kind: "reel",
      postID: "D9ReelCode1",
    });

    expect(parseInstagramUrl("https://www.instagram.com/juztmirrors/").ok).toBe(false);
    expect(parseInstagramUrl("https://evil.com/p/C8TestPost1/").ok).toBe(false);
    expect(parseInstagramUrl("http://www.instagram.com/p/C8TestPost1/").ok).toBe(false);
    expect(parseInstagramUrl("https://127.0.0.1/p/C8TestPost1/").ok).toBe(false);
  });

  it("restricts CDN URLs to approved Instagram CDN suffixes and rejects HTML bytes", () => {
    expect(isApprovedInstagramCdnUrl("https://scontent-maa2-1.cdninstagram.com/v/photo.jpg")).toBe(true);
    expect(isApprovedInstagramCdnUrl("https://instagram.fmaa2-2.fna.fbcdn.net/v/photo.jpg")).toBe(true);
    expect(isApprovedInstagramCdnUrl("https://www.instagram.com/p/C8TestPost1/")).toBe(false);
    expect(isApprovedInstagramCdnUrl("https://cdninstagram.com.attacker.example/a.jpg")).toBe(false);

    expect(
      inspectRasterImageMagicBytes(new TextEncoder().encode("<!DOCTYPE html><html>login</html>"))
    ).toBeNull();
    expect(
      inspectRasterImageMagicBytes(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 1]))
    ).toEqual({ mime: "image/png", ext: "png" });
  });
});

describe("Mirror crop geometry & HMAC design tokens", () => {
  it("keeps cover-fit crop layout within frame without blank edges", () => {
    const layout = computeMirrorCropLayout({
      naturalWidth: 1600,
      naturalHeight: 1600,
      aspect: "4:5",
      zoom: 1,
      panX: 1,
      panY: 0,
    });
    expect(layout.wFrac).toBeCloseTo(1.25, 5);
    expect(layout.hFrac).toBeCloseTo(1, 5);
    expect(layout.leftFrac).toBeCloseTo(0, 5);
  });

  it("verifies scoped proxy media and persistent design URL signatures", () => {
    const mediaTok = createProxyMediaToken({ kind: "p", postId: "C8TestPost1", mediaNum: 2 });
    expect(verifyProxyMediaToken(mediaTok)).toMatchObject({ kind: "p", postId: "C8TestPost1", mediaNum: 2 });
    expect(verifyProxyMediaToken(mediaTok + "x")).toBeNull();

    const designId = "des_0123456789abcdef0123456789abcdef";
    const sig = createDesignAccessToken(designId);
    expect(verifyDesignAccessToken(sig, designId)).toBe(true);
    expect(verifyDesignAccessToken(sig, "des_fedcba9876543210fedcba9876543210")).toBe(false);
    expect(isSignedDesignUrlValid(`/api/custom-mirror/design/${designId}?sig=${encodeURIComponent(sig)}`)).toBe(true);
    expect(isSignedDesignUrlValid(`https://evil.example/evil.png`)).toBe(false);
  });
});

describe("Next.js custom-mirror API routes", () => {
  it("resolves carousel items via Worker without exposing Worker secret to client response", async () => {
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      expect(url).toBe(`${TEST_WORKER_URL}/api/resolve`);
      expect((init?.headers as Record<string, string>)["X-Worker-Secret"]).toBe(TEST_WORKER_SECRET);
      return Response.json({
        ok: true,
        postId: "C8TestPost1",
        kind: "p",
        canonicalUrl: "https://www.instagram.com/p/C8TestPost1/",
        username: "cafedemo",
        caption: "Sunny corner",
        requestedIndex: 2,
        source: "merged",
        browserRenderingEnabled: true,
        medias: [
          { index: 1, type: "image", width: 1080, height: 1350, hasImage: true },
          { index: 2, type: "image", width: 1080, height: 1350, hasImage: true },
        ],
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    const res = await resolvePost(
      new Request("http://localhost:3000/api/custom-mirror/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.1" },
        body: JSON.stringify({ url: "https://www.instagram.com/p/C8TestPost1/?img_index=2" }),
      })
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.slides).toHaveLength(2);
    expect(body.slides[1].proxyUrl).toContain("/api/custom-mirror/image?token=");
    expect(JSON.stringify(body)).not.toContain(TEST_WORKER_SECRET);
  });

  it("rejects HTML payload masquerading as image on /api/custom-mirror/image", async () => {
    const token = createProxyMediaToken({ kind: "p", postId: "C8TestPost1", mediaNum: 1 });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("<html>Login</html>", { status: 200, headers: { "Content-Type": "image/jpeg" } }))
    );

    const req = new NextRequest(`http://localhost:3000/api/custom-mirror/image?token=${encodeURIComponent(token)}`);
    const res = await getMediaImage(req);
    expect(res.status).toBe(502);
  });

  it("uploads validated custom print artwork and blocks invalid signatures on GET", async () => {
    const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);
    const designId = "des_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";

    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.endsWith("/api/designs")) {
          return Response.json({
            ok: true,
            designId,
            contentType: "image/png",
            ext: "png",
            sizeBytes: pngBytes.byteLength,
            createdAt: "2026-12-16T00:00:00.000Z",
          });
        }
        return new Response(pngBytes, { status: 200, headers: { "Content-Type": "image/png" } });
      })
    );

    const form = new FormData();
    form.append("file", new File([pngBytes], "crop.png", { type: "image/png" }));
    form.append("metadata", JSON.stringify({ handle: "@juztmirrors" }));

    const uploadRes = await saveDesign(
      new Request("http://localhost:3000/api/custom-mirror/design", {
        method: "POST",
        headers: { "x-forwarded-for": "10.0.0.2" },
        body: form,
      })
    );
    expect(uploadRes.status).toBe(201);
    const saved = await uploadRes.json();
    expect(saved.designId).toBe(designId);
    expect(saved.designPath).toContain("/api/custom-mirror/design/");

    const badGet = await getDesign(
      new NextRequest(`http://localhost:3000/api/custom-mirror/design/${designId}?sig=tampered`),
      { params: Promise.resolve({ designId }) }
    );
    expect(badGet.status).toBe(403);

    const goodGet = await getDesign(new NextRequest(`http://localhost:3000${saved.designPath}`), {
      params: Promise.resolve({ designId }),
    });
    expect(goodGet.status).toBe(200);
    expect(new Uint8Array(await goodGet.arrayBuffer())).toEqual(pngBytes);
  });
});

describe("Checkout & Shopify order custom mirror attribute propagation", () => {
  it("forwards valid signed Print Design URL into createShopifyCart and rejects forged URLs", async () => {
    const designId = "des_bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
    const sig = createDesignAccessToken(designId);
    const validDesignUrl = `https://www.juztmirrors.in/api/custom-mirror/design/${designId}?sig=${encodeURIComponent(sig)}`;

    const badRes = await createRazorpayOrderRoute(
      new Request("http://localhost:3000/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [
            {
              merchandiseId: "gid://shopify/ProductVariant/999",
              quantity: 1,
              attributes: [{ key: "Print Design URL", value: "https://evil.example/payload.png" }],
            },
          ],
        }),
      })
    );
    expect(badRes.status).toBe(400);
    expect(createShopifyCart).not.toHaveBeenCalled();

    vi.mocked(createShopifyCart).mockResolvedValue({
      id: "gid://shopify/Cart/custom1",
      cost: { totalAmount: { amount: "2999.00", currencyCode: "INR" } },
    } as never);
    vi.mocked(fetchCartForOrder).mockResolvedValue({
      totalPaise: 299900,
      currency: "INR",
      lines: [
        {
          variantId: "gid://shopify/ProductVariant/999",
          quantity: 1,
          sku: "JZM-IGM-4824",
          title: "Instagram Custom Mirror",
          unitPaise: 299900,
          imageUrl: "",
          preorder: false,
          attributes: [
            { key: "Custom @Handle", value: "@mycafe" },
            { key: "Print Design URL", value: validDesignUrl },
          ],
        },
      ],
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ id: "order_custom1", amount: 299900, currency: "INR" }), { status: 200 }))
    );

    const okRes = await createRazorpayOrderRoute(
      new Request("http://localhost:3000/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [
            {
              merchandiseId: "gid://shopify/ProductVariant/999",
              quantity: 1,
              attributes: [
                { key: "Custom @Handle", value: "@mycafe" },
                { key: "Print Design URL", value: validDesignUrl },
              ],
            },
          ],
        }),
      })
    );
    expect(okRes.status).toBe(200);
    expect(createShopifyCart).toHaveBeenCalledWith([
      {
        merchandiseId: "gid://shopify/ProductVariant/999",
        quantity: 1,
        attributes: [
          { key: "Custom @Handle", value: "@mycafe" },
          { key: "Print Design URL", value: validDesignUrl },
        ],
      },
    ]);
  });

  it("includes custom line item properties and summary note in Shopify orderCreate input", () => {
    const orderInput = buildShopifyOrderInput({
      razorpayOrderId: "order_123",
      razorpayPaymentId: "pay_456",
      email: "buyer@example.com",
      shipping: {
        name: "Asha Rao",
        phone: "+919876543210",
        address1: "12 MG Road",
        city: "Chennai",
        state: "Tamil Nadu",
        pincode: "600001",
      },
      lines: [
        {
          variantId: "gid://shopify/ProductVariant/999",
          quantity: 1,
          properties: [
            { name: "Custom @Handle", value: "@mycafe" },
            { name: "Print Design ID", value: "des_bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb" },
          ],
        },
      ],
      amountPaise: 299900,
      currency: "INR",
    });

    expect(orderInput.lineItems[0]).toEqual({
      requiresShipping: true,
      variantId: "gid://shopify/ProductVariant/999",
      quantity: 1,
      properties: [
        { name: "Custom @Handle", value: "@mycafe" },
        { name: "Print Design ID", value: "des_bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb" },
      ],
    });
    expect(orderInput.note).toContain("[Item 1] Custom @Handle: @mycafe");
  });
});

vi.mock("@/lib/checkout/paymentLedger", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/lib/checkout/paymentLedger")>(),
  saveSnapshot: vi.fn(async () => undefined),
}));
