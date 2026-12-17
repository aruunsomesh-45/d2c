import { expect, it, vi } from "vitest";
import { storeDetails } from "@/lib/products/storeDetails";
import { buildRazorpayLineItems } from "@/lib/razorpay/lineItems";
import { createDesignAccessToken } from "@/lib/instagram/signing";

it("reads changed Shopify specifications independently of local product copy", () => {
  expect(storeDetails(`<p>New description.</p><h3>Product details</h3>
    <ul><li><strong>SKU:</strong> NEW</li><li>In the box: Kit &amp; card</li></ul>
    <h3>Dimensions and material</h3><ul><li>15 in</li><li>Glass</li><li>Red</li></ul>
    <h3>Shipping and returns</h3><p>Ships tomorrow.</p><h3>Mounting and care</h3><p>Dry wipe.</p>`))
    .toMatchObject({intro:["New description."], sku:"NEW", box:"Kit & card", dimensions:"15 in",
      material:"Glass", finish:"Red", shipping:"Ships tomorrow.", care:"Dry wipe."});
});

it("uses the signed storefront preview for discounted items and falls back for invalid signatures", () => {
  vi.stubEnv("INSTAFIX_DESIGN_SIGNING_SECRET", "x".repeat(40));
  try {
    const id = "des_" + "a".repeat(32);
    const path = "/api/custom-mirror/design/" + id + "?sig=" + createDesignAccessToken(id);
    const line = {variantId:"42", quantity:1, sku:null, title:"Custom", unitPaise:500,
      offerPaise:400, imageUrl:"https://cdn.shopify.com/mirror.jpg"};
    const result = buildRazorpayLineItems([path, path+"x"].map(value => ({
      ...line, attributes:[{key:"Print Design URL",value:"https://untrusted.example"+value}]
    })));
    expect(result.items.map(item => item.image_url)).toEqual(["https://www.juztmirrors.in"+path,line.imageUrl]);
    expect(result.totalPaise).toBe(800);
  } finally { vi.unstubAllEnvs(); }
});
