import { syncPaidOrder } from "@/lib/invoice/paidOrderSheet";
import { NextRequest, NextResponse } from "next/server";
import { verifyShopifyWebhookHmac } from "@/lib/invoice/security";
import { generateInvoiceFromShopifyOrder, issueCreditNoteForRefund } from "@/lib/invoice/invoiceService";
import { getInvoiceByShopifyOrderId } from "@/lib/invoice/invoiceRepository";
import { fetchShopifyAdminOrder, ShopifyAdminOrder } from "@/lib/invoice/shopifyAdmin";
import { bookShopifyShipment } from "@/lib/shadowfax/booking";
import { shadowfaxConfigured } from "@/lib/shadowfax/track";
import { canonicalForDelivery } from "@/lib/checkout/paymentLedger";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const hmacHeader = req.headers.get("x-shopify-hmac-sha256");
    const topic = req.headers.get("x-shopify-topic") || "orders/paid";

    // 1. Signature Verification. Fail closed: without a configured secret nothing can be verified, so nothing is processed.
    const secret = process.env.SHOPIFY_WEBHOOK_SECRET || process.env.SHOPIFY_CLIENT_SECRET;
    if (!secret) {
      console.error("[Webhook] SHOPIFY_WEBHOOK_SECRET is not configured. Rejecting webhook.");
      return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
    }
    if (!verifyShopifyWebhookHmac(rawBody, hmacHeader, secret) &&
        !(process.env.SHOPIFY_CLIENT_SECRET && verifyShopifyWebhookHmac(rawBody, hmacHeader, process.env.SHOPIFY_CLIENT_SECRET))) {
      console.warn("[Webhook] Invalid HMAC signature detected from caller.");
      return NextResponse.json({ error: "Invalid HMAC signature" }, { status: 401 });
    }

    const shop = req.headers.get("x-shopify-shop-domain");
    if (shop && process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN && shop !== process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN) {
      return NextResponse.json({ error: "Unexpected store" }, { status: 403 });
    }
    const payload = JSON.parse(rawBody);
    if (payload.test === true) return NextResponse.json({ action: "test_ignored" });

    // 2. Handle Refund Events (Credit Note creation)
    if (topic === "refunds/create" || payload.refund_line_items) {
      const orderId = String(payload.order_id);
      const existing = await getInvoiceByShopifyOrderId(orderId);
      if (!existing) {
        return NextResponse.json({ error: "Original invoice not found for refund" }, { status: 404 });
      }

      const refundAmount = parseFloat(payload.transactions?.[0]?.amount || payload.amount || "0");
      const reason = payload.note || "Customer return / goodwill adjustment";
      let creditNote;
      try {
        creditNote = await issueCreditNoteForRefund(existing.id, refundAmount, reason, String(payload.id));
      } catch (error) {
        if (!(error instanceof Error) || !/^Refund (exceeds|amount must)/.test(error.message)) throw error;
        // A refund that cannot be credited (for example, larger than the invoice balance) needs a person. Do not retry it.
        console.error("Credit note not issued:", error instanceof Error ? error.message : error);
        return NextResponse.json({ received: true, action: "credit_note_not_issued" }, { status: 200 });
      }

      return NextResponse.json({
        success: true,
        action: "credit_note_issued",
        creditNoteNumber: creditNote?.creditNoteNumber,
      });
    }

    // 3. Handle Order Paid / Create Events
    let order: ShopifyAdminOrder = payload;

    // Fetch authoritative order record via Shopify Admin API if order payload lacks full fields
    if (!order.line_items || order.line_items.length === 0) {
      const adminOrder = await fetchShopifyAdminOrder(order.id);
      if (adminOrder) {
        order = adminOrder;
      }
    }

    // Confirm financial status: only generate finalized tax invoices for valid financial states
    if (order.financial_status !== "paid") {
      console.info(
        `[Webhook] Order ${order.name} received with status '${order.financial_status}'. Skipping final tax invoice generation until paid.`
      );
      return NextResponse.json({
        status: "deferred",
        message: `Invoice deferred: financial status is ${order.financial_status}`,
      });
    }

    if (order.cancelled_at) return NextResponse.json({status:"cancelled"});
    if (!(await canonicalForDelivery(order.note, String(order.id)))) {
      console.error("Order held for payment reconciliation", order.id);
      return NextResponse.json({status:"payment_review"}, {status:503});
    }
    // 4. Generate or retrieve invoice idempotently
    const { invoice, isExisting } = await generateInvoiceFromShopifyOrder(order);

    const [sheet, booking] = await Promise.allSettled([
      syncPaidOrder(order),
      (async () => {
        if (process.env.SHADOWFAX_AUTO_BOOK !== "true" || !["orders/paid", "orders/create"].includes(topic)) return;
        if (!shadowfaxConfigured()) throw new Error("Missing carrier configuration");
        await bookShopifyShipment(order);
      })(),
    ]);
    if (sheet.status === "rejected" || booking.status === "rejected") {
      console.error("Order delivery incomplete", order.id, sheet.status, booking.status);
      return NextResponse.json({ error: "Order synchronization incomplete" }, { status: 503 });
    }

    return NextResponse.json({
      success: true,
      action: isExisting ? "idempotent_cached" : "invoice_generated",
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      financialStatus: invoice.financialStatus,
    });
  } catch {
    console.error("Shopify webhook processing failed");
    return NextResponse.json(
      { error: "Webhook processing error" },
      { status: 500 }
    );
  }
}
