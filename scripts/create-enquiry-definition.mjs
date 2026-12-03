// Creates the Shopify metaobject definition "just_mirrors_enquiry" used by the enquiry form.
// Run once per store: npm run setup:enquiry-definition
// Requires: `shopify auth login`, `shopify store auth --store <domain>` with write_metaobject_definitions.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const STORE = process.env.SHOPIFY_STORE_FOR_PULL || "qwqrk9-d0.myshopify.com";

const MUTATION = `mutation metaobjectDefinitionCreate($definition: MetaobjectDefinitionCreateInput!) {
  metaobjectDefinitionCreate(definition: $definition) {
    metaobjectDefinition { id type }
    userErrors { field message code }
  }
}`;

const text = (key, name) => ({ key, name, type: "single_line_text_field" });
const definition = {
  type: "just_mirrors_enquiry",
  name: "Just Mirrors Enquiries",
  // No access setting: Shopify rejects admin access on definitions created by an app.
  capabilities: { publishable: { enabled: false } },
  fieldDefinitions: [
    text("customer_name", "Customer name"),
    text("customer_phone", "Customer phone"),
    text("customer_email", "Customer email"),
    text("product_preference", "Product preference"),
    text("purchase_intent", "Purchase intent"),
    { key: "customer_reference", name: "Customer", type: "customer_reference" },
    { key: "submission_date", name: "Submission date", type: "date_time" },
    text("enquiry_status", "Enquiry status"),
    text("idempotency_key", "Submission key"),
    text("enquiry_subject", "Enquiry subject"),
    { key: "enquiry_message", name: "Enquiry message", type: "multi_line_text_field" },
    text("enquiry_source", "Form source"),
  ],
};

const dir = mkdtempSync(path.join(tmpdir(), "enquiry-def-"));
const varsFile = path.join(dir, "vars.json");
const queryFile = path.join(dir, "mutation.graphql");
writeFileSync(varsFile, JSON.stringify({ definition }));
writeFileSync(queryFile, MUTATION);
try {
  const out = execFileSync(
    "shopify",
    ["store", "execute", "--store", STORE, "--json", "--allow-mutations", "--query-file", queryFile, "--variable-file", varsFile],
    { encoding: "utf8", shell: process.platform === "win32" }
  );
  console.log(out.slice(out.indexOf('{\n  "data"') >= 0 ? out.indexOf('{\n  "data"') : 0));
} finally {
  rmSync(dir, { recursive: true, force: true });
}
