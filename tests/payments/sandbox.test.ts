import { loadEnvConfig } from "@next/env";
import { chromium, expect } from "@playwright/test";
import { it, vi, afterEach } from "vitest";
import { createRazorpayOrder } from "@/lib/razorpay/orders";
import { fetchRazorpayPayment } from "@/lib/razorpay/api";
import { verifyPaymentSignature } from "@/lib/razorpay/payment";
import { refundPaymentInFull } from "@/lib/razorpay/refunds";
import { buildForwardShipment } from "@/lib/shadowfax/booking";
import { createShadowfaxShipment, trackShadowfaxShipment } from "@/lib/shadowfax/track";
import type { ShopifyAdminOrder } from "@/lib/invoice/shopifyAdmin";

const run = process.env.JM_SANDBOX;
if (run) {
  vi.stubEnv("NODE_ENV", "development");
  loadEnvConfig(process.cwd(), true);
}
afterEach(() => vi.unstubAllEnvs());

it.runIf(run === "shipping")("books a staging-only AWB and checks carrier tracking", async () => {
  const token = process.env.SHADOWFAX_STAGING_API_TOKEN?.trim();
  if (!token || token === process.env.SHADOWFAX_API_TOKEN) throw new Error("Provide a separate Shadowfax staging token");
  vi.stubEnv("SHADOWFAX_API_TOKEN",token);
  vi.stubEnv("SHADOWFAX_BASE_URL","https://dale.staging.shadowfax.in/api");
  const shipment = buildForwardShipment({
    id:Date.now(), subtotal_price:"100.00",
    shipping_address:{ first_name:"Test", last_name:"Buyer",phone:"+919876543210",address1:"Test building",city:"Chennai",province:"Tamil Nadu",zip:"600001" },
    line_items:[{id:1,sku:"JM-DEMO",title:"Demo Mirror",quantity:1,price:"100.00",grams:700}],
  } as ShopifyAdminOrder,{SHADOWFAX_PICKUP_ADDRESS:JSON.stringify({
    name:"Test Seller", contact:"9876543211",address_line_1:"Test Studio",city:"Bengaluru",state:"Karnataka",pincode:560001,
  })});
  const awb = await createShadowfaxShipment(shipment!);
  console.log("Shadowfax staging AWB",awb);
  expect((await trackShadowfaxShipment(awb)).found).toBe(true);
},30000);

it.runIf(run === "payment")("creates, pays and refunds only a fresh Razorpay test order", async () => {
  const keyId=process.env.RAZORPAY_TEST_KEY_ID?.trim();
  const keySecret=process.env.RAZORPAY_TEST_KEY_SECRET?.trim();
  if(!keyId?.startsWith("rzp_test_") || !keySecret) throw new Error("Provide Razorpay test credentials");
  const creds={keyId,keySecret};
  const order=await createRazorpayOrder({
    amountPaise:10000,currency:"INR",receipt:"jm_demo_"+Date.now(),lineItemsTotalPaise:10000,
    lineItems:[{sku:"JM-DEMO",variant_id:"1",price:10000,offer_price:10000,quantity:1,name:"Demo mirror",description:"Sandbox"}],
    notes:{kind:"jm_sandbox_only"},
  },creds);
  console.log("Razorpay test order",order.id);
  const browser=await chromium.launch({channel:"chrome"});
  try {
    const page=await browser.newPage();
    await page.route("http://127.0.0.1:3000/sandbox",r=>r.fulfill({contentType:"text/html",body:"<button>Pay test order</button>"}));
    await page.goto("http://127.0.0.1:3000/sandbox");
    await page.addScriptTag({url:"https://checkout.razorpay.com/v1/checkout.js"});
    await page.evaluate(({key,id})=>{
      const w=window as unknown as {Razorpay:new(o:object)=>{open():void}; result?:unknown};
      document.querySelector("button")!.onclick=()=>new w.Razorpay({
        key,order_id:id,amount:10000,currency:"INR",name:"JuztMirrors test",
        prefill:{name:"Demo Buyer",email:"demo@example.com",contact:"9876543210"},
        handler:(response:unknown)=>{w.result=response;},
      }).open();
    },{key:keyId,id:order.id});
    await page.getByRole("button").click();
    const checkout=page.frameLocator('iframe.razorpay-checkout-frame');
    await checkout.getByText(/net\s*banking/i).first().click();
    const popup=page.waitForEvent("popup");
    await checkout.getByText(/ICICI Bank/i).first().click();
    await (await popup).getByText("Success",{exact:true}).first().click();
    const response=await (await page.waitForFunction(()=> (window as unknown as {result?:Record<string,string>}).result)).jsonValue();
    if(!response || response.razorpay_order_id!==order.id ||
      !verifyPaymentSignature(order.id,response.razorpay_payment_id,response.razorpay_signature,keySecret)) throw new Error("Invalid test signature");
    const paymentId=response.razorpay_payment_id;
    console.log("Razorpay test payment",paymentId);
    await expect.poll(async()=> (await fetchRazorpayPayment(paymentId,creds)).status,{timeout:45000}).toBe("captured");
    const payment=await fetchRazorpayPayment(paymentId,creds);
    if(payment.order_id!==order.id || payment.amount!==10000 || payment.currency!=="INR") throw new Error("Order mismatch");
    const refund=await refundPaymentInFull(payment,"Sandbox smoke test",creds);
    expect(refund.refunded).toBe(true);
    console.log("Razorpay test refund",refund.refundId);
    await expect.poll(async()=> (await fetchRazorpayPayment(paymentId,creds)).status,{timeout:60000}).toBe("refunded");
  } finally { await browser.close(); }
},210000);
