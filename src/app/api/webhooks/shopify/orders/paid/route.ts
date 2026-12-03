import { NextRequest, NextResponse } from "next/server";
import { verifyShopifyWebhookHmac } from "@/lib/invoice/security";
import { generateInvoiceFromShopifyOrder, issueCreditNoteForRefund } from "@/lib/invoice/invoiceService";
import { getInvoiceByShopifyOrderId } from "@/lib/invoice/invoiceRepository";
import { fetchShopifyAdminOrder, ShopifyAdminOrder } from "@/lib/invoice/shopifyAdmin";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const hmacHeader = req.headers.get("x-shopify-hmac-sha256");
    const topic = req.headers.get("x-shopify-topic") || "orders/paid";

    // 1. Signature Verification. Fail closed: without a configured secret nothing can be verified, so nothing is processed.
    if (!process.env.SHOPIFY_WEBHOOK_SECRET) {
      console.error("[Webhook] SHOPIFY_WEBHOOK_SECRET is not configured. Rejecting webhook.");
      return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
    }
    if (!verifyShopifyWebhookHmac(rawBody, hmacHeader)) {
      console.warn("[Webhook] Invalid HMAC signature detected from caller.");
      return NextResponse.json({ error: "Invalid HMAC signature" }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);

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
    if (order.financial_status !== "paid" && order.financial_status !== "authorized") {
      console.info(
        `[Webhook] Order ${order.name} received with status '${order.financial_status}'. Skipping final tax invoice generation until paid.`
      );
      return NextResponse.json({
        status: "deferred",
        message: `Invoice deferred: financial status is ${order.financial_status}`,
      });
    }

    // 4. Generate or retrieve invoice idempotently
    const { invoice, isExisting } = await generateInvoiceFromShopifyOrder(order);

    return NextResponse.json({
      success: true,
      action: isExisting ? "idempotent_cached" : "invoice_generated",
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      financialStatus: invoice.financialStatus,
    });
  } catch (error) {
    console.error("[Webhook Error] /api/webhooks/shopify/orders/paid failed:", error);
    return NextResponse.json(
      { error: "Webhook processing error", details: (error as Error).message },
      { status: 500 }
    );
  }
}
