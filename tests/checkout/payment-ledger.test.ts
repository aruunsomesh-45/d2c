import { beforeEach, describe, expect, it, vi } from "vitest";
import { adminGraphql } from "@/lib/shopify/admin";
import { canonicalForDelivery, fingerprint, readLedger, saveSnapshot } from "@/lib/checkout/paymentLedger";
import { checkFinancials } from "@/lib/checkout/reconcile";
import { GET } from "@/app/api/cron/checkout-audit/route";

vi.mock("@/lib/shopify/admin",()=>({adminGraphql:vi.fn()}));
const api=vi.mocked(adminGraphql);
beforeEach(()=>api.mockReset());
const note="Razorpay order order_test, payment pay_test";
const order={id:"gid://shopify/Order/1",name:"#1"};
const entry={state:"complete",order,orderId:"order_test",at:1};
const field=(value:unknown)=>({currentAppInstallation:{id:"app",record:value?{value:JSON.stringify(value),compareDigest:"old"}:null}});

describe("Shopify payment storage",()=>{
  it("uses a single create-only write for payment and intent then compares the returned digest",async()=>{
    api.mockResolvedValueOnce(field(null)).mockResolvedValue({metafieldsSet:{metafields:[{compareDigest:"new"},{compareDigest:"other"}],userErrors:[]}});
    const ledger=await readLedger("pay_test","order_test");
    const digest=await ledger.save({orderId:"order_test",state:"submitted",at:1},null,fingerprint("cart"));
    const fields=api.mock.calls[1][1].fields as {key:string;compareDigest:string|null}[];
    expect(fields).toHaveLength(2);
    expect(fields.every(f=>f.key.length<=64 && f.compareDigest===null)).toBe(true);
    await ledger.save({...entry,state:"complete"},digest);
    expect(api.mock.calls[2][1].fields).toMatchObject([{compareDigest:"new"}]);
  });
  it("blocks checkout before exposing a second payment when the attempt was claimed",async()=>{
    api.mockResolvedValueOnce({currentAppInstallation:{id:"app",claim:{id:"prior"}}});
    expect(await saveSnapshot("order_test",{intent:fingerprint("cart"),cart:{lines:[],totalPaise:100,currency:"INR"},amount:100,code:null})).toBe(false);
    expect(api).toHaveBeenCalledTimes(1);
  });
  it("blocks duplicate invoices, sheets and shipments for noncanonical or ambiguous orders",async()=>{
    api.mockResolvedValueOnce(field(entry)).mockResolvedValueOnce(field(entry)).mockResolvedValueOnce(field({...entry,state:"review"}));
    expect(await canonicalForDelivery(note,"1")).toBe(true);
    expect(await canonicalForDelivery(note,"2")).toBe(false);
    expect(await canonicalForDelivery(note,"1")).toBe(false);
  });
  it("protects scheduled reconciliation and detects refunded Shopify orders with a live capture",async()=>{
    expect((await GET(new Request("https://example.com"))).status).toBe(401);
    const payment={id:"pay_test",order_id:"order_test",amount:100,currency:"INR",status:"captured" as const};
    const sale={authorizationCode:"pay_test",status:"SUCCESS",amountSet:{shopMoney:{amount:"1.00",currencyCode:"INR"}}};
    const paid={transactions:[sale],cancelledAt:null,displayFinancialStatus:"PAID"};
    expect(checkFinancials(payment,paid)).toBeNull();
    expect(checkFinancials(payment,{...paid,displayFinancialStatus:"REFUNDED"})).toBe("financial_status");
    expect(checkFinancials(payment,{...paid,transactions:[sale,sale]})).toBe("transaction_count");
    expect(checkFinancials({...payment,amount:200},paid)).toBe("transaction_amount");
  });
});
