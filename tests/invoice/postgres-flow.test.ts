import { PGlite } from "@electric-sql/pglite";
import { createHmac } from "node:crypto";
import { afterAll, expect, it, vi } from "vitest";
import { POST } from "@/app/api/webhooks/shopify/orders/paid/route";
import { getInvoiceByShopifyOrderId } from "@/lib/invoice/invoiceRepository";

const sql = new PGlite();
vi.mock("pg", () => ({
  Pool: class {
    async connect() { return this; }
    release() {}
    async query(statement: string, params?: unknown[]) {
      return params ? sql.query(statement, params.map(v => typeof v === "object" ? JSON.stringify(v) : v)) : (await sql.exec(statement))[0];
    }
  },
}));

afterAll(async () => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  await sql.close();
});

it("authenticates paid events, retries failed Sheets delivery without duplicating invoices and credits a refund once", async () => {
  vi.stubEnv("DATABASE_URL","postgres://isolated");
  vi.stubEnv("SHOPIFY_WEBHOOK_SECRET",undefined);
  vi.stubEnv("SHOPIFY_CLIENT_SECRET","fixture-signature");
  vi.stubEnv("INVOICE_SECURITY_SECRET","x".repeat(48));
  vi.stubEnv("GOOGLE_ORDERS_WEBHOOK_URL",undefined);
  vi.stubEnv("GOOGLE_SHEETS_WEBHOOK_URL","https://fixture.example/sheets");
  const send = vi.fn().mockResolvedValueOnce(new Response(null,{status:503}))
    .mockResolvedValueOnce(Response.json({success:true}));
  vi.stubGlobal("fetch",send);
  const order = {
    id: 672, name: "#672", order_number: 672, email: "qa@example.org",
    created_at: "2026-01-04T00:00:00Z", financial_status:"paid", total_price:"100.00",
    subtotal_price:"100.00",total_discounts:"0", total_tax:"0",currency:"INR",
    line_items:[{id:3,title:"Mirror",quantity:1,price:"100.00"}],
    shipping_address:{first_name:"=TEST",city:"Chennai",province:"Tamil Nadu",zip:"600001"},
    note:"Razorpay order order_demo, payment pay_demo",
  };
  function post(data: object, topic="orders/paid", secret="fixture-signature") {
    const body=JSON.stringify(data);
    return POST(new Request("https://store.example/api/webhooks/shopify/orders/paid",{method:"POST",body,headers:{
      "x-shopify-topic":topic,"x-shopify-hmac-sha256":createHmac("sha256",secret).update(body).digest("base64"),
    }}) as never);
  }
  expect((await post(order,"orders/paid","wrong")).status).toBe(401);
  expect((await post({...order,test:true})).status).toBe(200);
  expect(send).not.toHaveBeenCalled();
  expect((await post(order)).status).toBe(503);
  const first=await getInvoiceByShopifyOrderId("672");
  expect(first?.securityToken).toBeTruthy();
  expect((await post(order)).status).toBe(200);
  expect((await post(order)).status).toBe(200);
  expect(send).toHaveBeenCalledTimes(2);
  expect(JSON.parse(send.mock.calls[1][1].body)).toMatchObject({
    name:"'=TEST",orderId:"672",paymentId:"pay_demo",idempotencyKey:"shopify-672",
  });
  // A duplicate paid/create callback must never contact a carrier or book a second shipment.
  await Promise.all([post(order), post(order, "orders/create")]);
  expect(send.mock.calls.map(call => call[0])).toEqual(["https://fixture.example/sheets", "https://fixture.example/sheets"]);
  const refund={id:123,order_id:672,transactions:[{amount:"25.00"}]};
  for(let i=0;i<2;i++) expect((await post(refund,"refunds/create")).status).toBe(200);
  const last=await getInvoiceByShopifyOrderId("672");
  expect(last?.id).toBe(first?.id);
  expect(last?.creditNotes).toHaveLength(1);
  expect(last?.pricing.amountPaid).toBe(75);
  expect((await sql.query("SELECT * FROM jm_invoice_audit")).rows).toHaveLength(2);
},60000);

vi.mock("@/lib/checkout/paymentLedger", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/lib/checkout/paymentLedger")>(),
  canonicalForDelivery: vi.fn(async () => true),
}));
