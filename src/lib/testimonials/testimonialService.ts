import { writeSheet } from "@/lib/contact/delivery";
import fs from "fs";
import path from "path";
import { ProductTestimonial, ReviewSubmissionPayload, TestimonialGroup } from "@/types/testimonial";
import { shopifyFetch } from "@/lib/shopify/client";

const DATA_FILE_PATH = path.join(process.cwd(), "data", "testimonials", "testimonials.json");

export function classifyProductGroup(handle: string): TestimonialGroup {
  const h = handle.toLowerCase();
  if (h.includes("coke")) return "diet-coke";
  if (h.includes("weeknd") || h.includes("bts") || h.includes("sabrina") || h.includes("damn") || h.includes("artist")) {
    return "artistic";
  }
  if (h.includes("custom") || h.includes("quote") || h.includes("instagram") || h.includes("mclovin") || h.includes("code")) {
    return "custom";
  }
  return "convex";
}

/**
 * Reads local moderated testimonials file safely.
 */
function readLocalTestimonials(): ProductTestimonial[] {
  try {
    if (!fs.existsSync(DATA_FILE_PATH)) {
      return [];
    }
    const raw = fs.readFileSync(DATA_FILE_PATH, "utf-8");
    return JSON.parse(raw) as ProductTestimonial[];
  } catch (error) {
    console.warn("Failed to read local testimonials:", error);
    return [];
  }
}

/**
 * Attempts to fetch metaobjects of type 'product_testimonial' from Shopify Storefront API.
 * If none configured or metaobjects API returns empty, falls back gracefully to local repository.
 */
async function fetchShopifyMetaobjectTestimonials(): Promise<ProductTestimonial[]> {
  try {
    const query = `
      query GetProductTestimonials {
        metaobjects(type: "product_testimonial", first: 50) {
          edges {
            node {
              id
              handle
              fields {
                key
                value
                reference {
                  ... on MediaImage {
                    image {
                      url
                    }
                  }
                  ... on Product {
                    handle
                  }
                }
              }
            }
          }
        }
      }
    `;

    const res = await shopifyFetch<{
      metaobjects: {
        edges: Array<{
          node: {
            id: string;
            handle: string;
            fields: Array<{
              key: string;
              value: string;
              reference?: {
                image?: { url: string };
                handle?: string;
              };
            }>;
          };
        }>;
      };
    }>({ query, revalidate: 60 });

    const edges = res?.data?.metaobjects?.edges || [];
    if (!edges.length) return [];

    return edges.map(({ node }) => {
      const getField = (k: string) => node.fields.find((f) => f.key === k);
      const photoRef = getField("customer_photo")?.reference;
      const productRef = getField("product_reference")?.reference?.handle || getField("product_reference")?.value || "";

      const group = classifyProductGroup(productRef);

      return {
        id: node.id,
        productReference: productRef,
        productGroup: group,
        reviewTitle: getField("review_title")?.value || "Customer Story",
        reviewContent: getField("review_content")?.value || "",
        customerName: getField("customer_name")?.value || undefined,
        customerLocation: getField("customer_location")?.value || undefined,
        customerPhoto: photoRef?.image?.url || getField("customer_photo")?.value || undefined,
        verifiedPurchase: getField("verified_purchase")?.value === "true",
        reviewDate: getField("review_date")?.value || new Date().toISOString().split("T")[0],
        status: (getField("status")?.value?.toLowerCase() === "active" ? "active" : "pending") as "active" | "pending",
      };
    });
  } catch {
    // If Shopify metaobjects aren't initialized or token lacks scope, return empty
    return [];
  }
}

/**
 * Fetches all active testimonials by merging Shopify metaobjects with local data.
 */
export async function getAllActiveTestimonials(): Promise<ProductTestimonial[]> {
  const [shopifyList, localList] = await Promise.all([
    fetchShopifyMetaobjectTestimonials(),
    Promise.resolve(readLocalTestimonials()),
  ]);

  const map = new Map<string, ProductTestimonial>();

  // Add local items
  for (const item of localList) {
    if (item.status === "active") {
      map.set(item.id, item);
    }
  }

  // Override/supplement with live Shopify metaobjects
  for (const item of shopifyList) {
    if (item.status === "active") {
      map.set(item.id, item);
    }
  }

  return Array.from(map.values());
}

/**
 * Returns exactly 3 relevant active testimonials for a specific product.
 * Prioritizes exact product match, then falls back to other products in the same group.
 */
export async function getTestimonialsForProduct(productHandle: string, limit = 3): Promise<ProductTestimonial[]> {
  const all = await getAllActiveTestimonials();
  const group = classifyProductGroup(productHandle);

  // Exact product matches
  const exact = all.filter(
    (t) => t.productReference.toLowerCase() === productHandle.toLowerCase()
  );

  // Same product category grouping
  const groupMatches = all.filter(
    (t) => t.productGroup === group && !exact.some((e) => e.id === t.id)
  );

  const combined = [...exact, ...groupMatches];
  return combined.slice(0, limit);
}

/**
 * Returns testimonials grouped for the 4 primary collections.
 */
export async function getTestimonialsForGroup(group: TestimonialGroup, limit = 3): Promise<ProductTestimonial[]> {
  const all = await getAllActiveTestimonials();
  return all.filter((t) => t.productGroup === group).slice(0, limit);
}

/**
 * Appends a new review with "pending" status awaiting merchant moderation.
 */
export async function submitPendingReview(payload: ReviewSubmissionPayload): Promise<{ success: boolean; id: string }> {
  const newId = `rev-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const group = classifyProductGroup(payload.productHandle);

  const newEntry: ProductTestimonial = {
    id: newId,
    productReference: payload.productHandle,
    productTitle: payload.productTitle,
    productGroup: group,
    reviewTitle: payload.reviewTitle.trim(),
    reviewContent: payload.reviewContent.trim(),
    customerName: payload.customerName?.trim() || undefined,
    customerLocation: payload.customerLocation?.trim() || undefined,
    customerPhoto: payload.customerPhoto?.trim() || undefined,
    verifiedPurchase: false, // strictly false until verified against Shopify order
    reviewDate: new Date().toISOString().split("T")[0],
    status: "pending", // awaiting moderation
  };

  if (process.env.VERCEL === "1" || process.env.NODE_ENV === "production") {
    const cell = (text: string) => /^[=+@-]/.test(text.trim()) ? "'" + text : text;
    await writeSheet({
      timestamp: new Date().toISOString(), source: "pending-review",
      name: cell(newEntry.customerName || "Anonymous"), subject: cell(newEntry.reviewTitle),
      message: ["Product: " + newEntry.productReference, "Review: " + newEntry.reviewContent,
        "Location: " + (newEntry.customerLocation || ""), "Reference: " + newId].join("\n"),
      status: "pending", verifiedPurchase: false,
    }).catch(() => { throw new Error("Unable to record review. Please try again."); });
    return { success: true, id: newId };
  }
  const list = readLocalTestimonials();
  list.push(newEntry);

  try {
    fs.mkdirSync(path.dirname(DATA_FILE_PATH), { recursive: true });
    fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(list, null, 2), "utf-8");
    return { success: true, id: newId };
  } catch (error) {
    console.error("Failed to save pending review:", error);
    throw new Error("Unable to record review. Please try again.");
  }
}
