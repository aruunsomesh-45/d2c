// Pulls every product (including drafts) from the Shopify store through the Shopify CLI
// and writes them to data/shopify-products.json. Run: npm run pull:products
//
// Requires: `shopify auth login` and `shopify store auth` already done for the store.
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const STORE = process.env.SHOPIFY_STORE_FOR_PULL || "qwqrk9-d0.myshopify.com";
const here = path.dirname(fileURLToPath(import.meta.url));
const outFile = path.join(here, "..", "data", "shopify-products.json");

const QUERY = `query {
  products(first: 100) {
    nodes {
      id handle title status vendor productType tags descriptionHtml
      seo { title description }
      totalInventory
      onlineStoreUrl
      featuredImage { url altText }
      media(first: 10) { nodes { ... on MediaImage { id alt image { url altText width height } } } }
      variants(first: 10) { nodes { sku price title inventoryQuantity } }
    }
  }
}`;

// The query goes through a file: passing a multi-line query as an argument breaks under the Windows shell.
const queryFile = path.join(tmpdir(), `shopify-products-${process.pid}.graphql`);
writeFileSync(queryFile, QUERY, "utf8");

let raw;
try {
  raw = execFileSync(
    "shopify",
    ["store", "execute", "--store", STORE, "--json", "--query-file", queryFile],
    { encoding: "utf8", maxBuffer: 20 * 1024 * 1024, shell: process.platform === "win32" }
  );
} finally {
  rmSync(queryFile, { force: true });
}

// --json mode prints progress lines before the result; the result is the JSON object that starts with "data".
const start = raw.indexOf('{\n  "data"');
if (start < 0) throw new Error("No data in Shopify CLI output: " + raw.slice(0, 300));
const parsed = JSON.parse(raw.slice(start));
const products = parsed?.data?.products?.nodes;
if (!Array.isArray(products)) {
  throw new Error("Unexpected response from Shopify CLI: " + raw.slice(0, 300));
}

mkdirSync(path.dirname(outFile), { recursive: true });
writeFileSync(
  outFile,
  JSON.stringify({ store: STORE, pulledAt: new Date().toISOString(), products }, null, 2) + "\n",
  "utf8"
);
console.log(`Saved ${products.length} products from ${STORE} to ${path.relative(process.cwd(), outFile)}`);
