// Dropdown options for the enquiry form. The `value` is stored in Shopify, so keep these stable.

export const PRODUCT_PREFERENCES = [
  { value: "custom-mirrors", label: "Custom mirrors" },
  { value: "artistic-mirrors", label: "Artistic mirrors" },
  { value: "designer-mirrors", label: "Designer mirrors" },
  { value: "full-length-mirrors", label: "Full-length mirrors" },
  { value: "not-sure-yet", label: "Not sure yet" },
] as const;

export const PURCHASE_INTENTS = [
  { value: "ready-to-order", label: "Ready to place an order" },
  { value: "finalising-design", label: "Finalising my design and requirements" },
  { value: "comparing-options", label: "Comparing different mirror options" },
  { value: "future-project", label: "Planning a future interior project" },
  { value: "just-exploring", label: "Just exploring for inspiration" },
] as const;

export const COUNTRY_CODES = [
  { value: "+91", label: "India (+91)" },
  { value: "+1", label: "USA / Canada (+1)" },
  { value: "+44", label: "UK (+44)" },
  { value: "+971", label: "UAE (+971)" },
  { value: "+65", label: "Singapore (+65)" },
  { value: "+61", label: "Australia (+61)" },
] as const;

export type ProductPreference = (typeof PRODUCT_PREFERENCES)[number]["value"];
export type PurchaseIntent = (typeof PURCHASE_INTENTS)[number]["value"];
