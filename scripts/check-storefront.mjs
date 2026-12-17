import env from "@next/env";
import assert from "node:assert/strict";
env.loadEnvConfig(process.cwd(), true);
const config = process.env;
const base = "http://127.0.0.1:3000";
const response = await fetch(`https://${config.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN}/api/${config.NEXT_PUBLIC_SHOPIFY_API_VERSION}/graphql.json`, {
  method:"POST", headers:{"Content-Type":"application/json",
    "X-Shopify-Storefront-Access-Token":config.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN},
  body:JSON.stringify({query:"{products(first:30){nodes{handle description variants(first:1){nodes{id sku}}}}}"})
});
const products = (await response.json()).data.products.nodes;
assert(products.length);
const home = await (await fetch(base)).text();
for (const product of products.slice(0,10)) {
  const path = "/products/"+product.handle;
  assert(home.includes('href="'+path+'"'),path+" missing on home");
  const page = await fetch(base+path);
  assert.equal(page.status,200);
  const html = (await page.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"");
  const sku = product.variants.nodes[0]?.sku;
  if (sku) assert(html.includes(sku),path+" missing SKU");
  console.log("Home link and product page OK",path);
}
