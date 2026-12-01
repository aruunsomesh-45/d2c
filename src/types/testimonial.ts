export type TestimonialGroup = "convex" | "diet-coke" | "artistic" | "custom";

export interface ProductTestimonial {
  id: string;
  productReference: string; // Product handle, ID, or category slug
  productTitle?: string;
  productGroup: TestimonialGroup;
  reviewTitle: string;
  reviewContent: string;
  customerName?: string;
  customerLocation?: string;
  customerPhoto?: string;
  verifiedPurchase: boolean;
  reviewDate: string; // ISO format: YYYY-MM-DD
  status: "active" | "pending";
}

export interface ReviewSubmissionPayload {
  productHandle: string;
  productTitle?: string;
  customerName?: string;
  customerLocation?: string;
  reviewTitle: string;
  reviewContent: string;
  customerPhoto?: string;
}
