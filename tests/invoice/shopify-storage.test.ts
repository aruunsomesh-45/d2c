import { afterEach, expect, it, vi } from "vitest";
import { adminGraphql } from "@/lib/shopify/admin";
import { generateInvoiceFromShopifyOrder, issueCreditNoteForRefund } from "@/lib/invoice/invoiceService";
import { getInvoiceById } from "@/lib/invoice/invoiceRepository";
import { syncPaidOrder } from "@/lib/invoice/paidOrderSheet";
import { verifyInvoiceAccessToken } from "@/lib/invoice/security";
import type { ShopifyAdminOrder } from "@/lib/invoice/shopifyAdmin";

vi.mock("@/lib/shopify/admin",()=>({adminGraphql:vi.fn()}));
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();vi.resetAllMocks()});

it("persists encrypted invoice, delivery state and refunds on Shopify without local files", async () => {
  vi.stubEnv("INVOICE_STORAGE","shopify");
  vi.stubEnv("DATABASE_URL",undefined);
  vi.stubEnv("INVOICE_SECURITY_SECRET","fixture".repeat(10));
  vi.stubEnv("GOOGLE_SHEETS_WEBHOOK_URL","https://example.org");
  vi.stubEnv("GOOGLE_ORDERS_WEBHOOK_URL",undefined);
  const fields=new Map<string,{value:string;compareDigest:string}>();
  let revision=0;
  vi.mocked(adminGraphql).mockImplementation(async <T>(query:string,variables:Record<string,unknown>)=>{
    if(query.includes("ReadOrderField")) return {order:{metafield:fields.get(String(variables.key))??null}} as T;
    const field=variables.field as {key:string;value:string;compareDigest:string|null};
    expect(field.compareDigest).toBe(fields.get(field.key)?.compareDigest??null);
    const entry={value:field.value,compareDigest:String(++revision)};
    fields.set(field.key,entry);
    return {metafieldsSet:{metafields:[entry],userErrors:[]}} as T;
  });
  const send=vi.fn().mockResolvedValueOnce(new Response("success"));
  vi.stubGlobal("fetch",send);
  const order={id:321,name:"#1001",order_number:1001,created_at:new Date().toISOString(),
    email:"buyer@example.org",financial_status:"paid",currency:"INR",total_price:"100.00",
    subtotal_price:"100",total_discounts:"0",total_tax:"0",line_items:[{id:1,title:"Test",quantity:1,price:"100"}]
  } as ShopifyAdminOrder;
  const {invoice}=await generateInvoiceFromShopifyOrder(order);
  const raw=fields.get("invoice_v1")!.value;
  expect(raw).not.toContain(order.email);
  expect(raw).not.toContain(invoice.securityToken);
  expect(verifyInvoiceAccessToken(invoice.securityToken,invoice.id).isValid).toBe(true);
  expect((await generateInvoiceFromShopifyOrder(order)).isExisting).toBe(true);
  const designId = "des_" + "f".repeat(32);
  order.line_items[0].properties = [
    {name:"Print Design ID",value:designId},
    {name:"Custom @Handle",value:"@shopper"},
    {name:"Instagram URL",value:"https://www.instagram.com/shopper/"},
    {name:"Print Design URL",value:"https://example.org/private?sig=secret"},
  ];
  await syncPaidOrder({...order,financial_status:"pending"});
  expect(send).not.toHaveBeenCalled();
  await syncPaidOrder(order);
  await syncPaidOrder(order);
  expect(send).toHaveBeenCalledTimes(1);
  expect(JSON.parse(send.mock.calls[0][1].body)).toMatchObject({
    designId, status:"paid", instagramHandle:"shopper", instagramUrl:"https://www.instagram.com/shopper/"
  });
  expect(send.mock.calls[0][1].body).not.toContain("sig=secret");
  for(let i=0;i<2;i++) await issueCreditNoteForRefund(invoice.id,20,"test","456");
  const saved=await getInvoiceById(invoice.id);
  expect(saved?.creditNotes).toHaveLength(1);
  expect(saved?.pricing.amountPaid).toBe(80);
  vi.stubEnv("INVOICE_SECURITY_SECRET","wrong".repeat(10));
  await expect(getInvoiceById(invoice.id)).rejects.toThrow();
});
