import { describe, it, expect, vi } from "vitest";
import { fulfilPaidPayment, type FulfilDeps } from "@/lib/checkout/fulfil";
import { encodeCheckoutNotes } from "@/lib/checkout/notes";
import type { PaymentRecord } from "@/lib/checkout/paymentLedger";

const CART = "gid://shopify/Cart/abc123?key=xyz";
const notes = encodeCheckoutNotes({ cartId: CART });
const customer_details = {
  email: "asha@example.com",
  contact: "+919876543210",
  shipping_address: { name: "Asha Rao", line1: "12 MG Road, Indiranagar", city: "Bengaluru", state: "Karnataka", zipcode: "560038" },
};

const goodOrder = { id: "order_1", amount: 149900, amount_paid: 0, currency: "INR", receipt: null, status: "created", notes, customer_details };
const goodPayment = { id: "pay_1", order_id: "order_1", amount: 149900, currency: "INR", status: "captured" as const };
const goodCart = {
  totalPaise: 149900,
  currency: "INR",
  lines: [{ variantId: "gid://shopify/ProductVariant/1", quantity: 1, sku: "JZM-CVX-12", title: "Classic Convex", unitPaise: 149900, imageUrl: "" }],
};
const created = { id: "gid://shopify/Order/9", name: "#1042" };

type Over = { order?: unknown; payment?: unknown; cart?: unknown; createOrder?: () => Promise<unknown> };

function makeDeps(over: Over = {}): FulfilDeps {
  return {
    fetchOrder: vi.fn(async () => (over.order ?? goodOrder) as never),
    fetchPayment: vi.fn(async () => (over.payment ?? goodPayment) as never),
    fetchCart: vi.fn(async () => (over.cart === undefined ? goodCart : over.cart) as never),
    createOrder: vi.fn((over.createOrder ?? (async () => created)) as never),
  };
}

const input = { razorpayOrderId: "order_1", razorpayPaymentId: "pay_1" };

function guarded() {
  const deps = makeDeps({order:{...goodOrder,amount_paid:goodOrder.amount,notes:{...notes,snapshot:"v1"}}});
  const state: { record: PaymentRecord|null; digest: string|null } = {record:null,digest:null};
  const save = vi.fn(async (record:PaymentRecord, digest:string|null) => {
    if (digest !== state.digest) throw new Error("stale");
    state.record = record;
    state.digest = String(Number(state.digest)+1);
    return state.digest;
  });
  const find = vi.fn(async ():Promise<typeof created[]>=>[]);
  const snapshot = {cart:{...goodCart,lines:goodCart.lines.map(l=>({...l,preorder:false}))},amount:goodPayment.amount,code:null as string|null,intent:"intent"};
  deps.ledger = { read: async()=>({...state,snapshot,save}), find };
  deps.refund = vi.fn(async()=>({refunded:true,message:"ok"}));
  return {deps,state,save,find,snapshot};
}

describe("durable payment processing",()=>{
  it("allows one sale across 100 concurrent callbacks and reuses it after cart expiry",async()=>{
    const {deps,state} = guarded();
    await Promise.all(Array.from({length:100},()=>fulfilPaidPayment(input,{...deps})));
    expect(deps.createOrder).toHaveBeenCalledTimes(1);
    expect(state.record?.state).toBe("complete");
    expect(await fulfilPaidPayment(input,{...deps})).toEqual({ok:true,order:created,alreadyCreated:true});
    expect(deps.fetchCart).not.toHaveBeenCalled();
    expect(deps.refund).not.toHaveBeenCalled();
  });
  it("recovers a lost Shopify response after search catches up",async()=>{
    const {deps,find} = guarded();
    deps.createOrder=vi.fn(async()=>{throw new Error("timeout")});
    await fulfilPaidPayment(input,deps);
    expect(await fulfilPaidPayment(input,deps)).toMatchObject({ok:false,retryable:true});
    find.mockResolvedValue([created]);
    expect(await fulfilPaidPayment(input,deps)).toMatchObject({ok:true,alreadyCreated:true});
    expect(deps.createOrder).toHaveBeenCalledTimes(1);
    expect(deps.refund).not.toHaveBeenCalled();
  });
  it("holds conflicting historical orders without side effects",async()=>{
    const {deps,find,state}=guarded();
    find.mockResolvedValue([created,{id:"2",name:"#2"}]);
    await fulfilPaidPayment(input,deps);
    expect(state.record?.reason).toBe("duplicate_orders");
    expect(deps.createOrder).not.toHaveBeenCalled();
    expect(deps.refund).not.toHaveBeenCalled();
  });
  it.each([{amount_refunded:1},{order_id:"order_other"},{amount:1},{status:"authorized"},{method:"cod"},{currency:"USD"}])("blocks unsafe payment %o",async patch=>{
    const {deps}=guarded();
    deps.fetchPayment=async()=>({...goodPayment,...patch} as typeof goodPayment);
    await fulfilPaidPayment(input,deps);
    expect(deps.createOrder).not.toHaveBeenCalled();
    expect(deps.refund).not.toHaveBeenCalled();
  });
  it("uses frozen line items when the current cart has changed",async()=>{
    const {deps,snapshot}=guarded();
    snapshot.cart.lines[0].variantId="frozen";
    await fulfilPaidPayment(input,deps);
    expect(deps.createOrder).toHaveBeenCalledWith(expect.objectContaining({lines:[expect.objectContaining({variantId:"frozen",unitPaise:149900})]}));
  });
  it("never retries a refund after losing its acknowledgement",async()=>{
    const {deps,state,snapshot}=guarded();
    snapshot.code="WELCOME";
    deps.fetchOrder=async()=>({...goodOrder,amount_paid:goodPayment.amount,notes:{...notes,discount_code:"WELCOME"}});
    deps.claimDiscount=async()=>({ok:false,reason:"already_used",message:"used"});
    deps.refund=vi.fn(async()=>{throw new Error("lost")});
    await fulfilPaidPayment(input,deps);
    await fulfilPaidPayment(input,deps);
    expect(deps.refund).toHaveBeenCalledTimes(1);
    expect(deps.createOrder).not.toHaveBeenCalled();
    expect(state.record?.state).toBe("refunding");
  });
  it("does not fulfil or auto-refund a second capture when another payment owns the attempt",async()=>{
    const {deps,save}=guarded();
    save.mockRejectedValue(new Error("intent already claimed"));
    expect(await fulfilPaidPayment(input,deps)).toMatchObject({ok:false,retryable:true});
    expect(deps.createOrder).not.toHaveBeenCalled();
    expect(deps.refund).not.toHaveBeenCalled();
  });
  it("waits for delayed shipping without refunding or creating a placeholder",async()=>{
    const {deps}=guarded();
    deps.fetchOrder=async()=>({...goodOrder,amount_paid:goodPayment.amount,customer_details:undefined});
    expect(await fulfilPaidPayment(input,deps)).toMatchObject({ok:false,retryable:true});
    expect(deps.createOrder).not.toHaveBeenCalled();
    expect(deps.refund).not.toHaveBeenCalled();
  });
});

describe("fulfilPaidPayment", () => {
  it("creates the Shopify order once every check passes, using the address from the Razorpay order", async () => {
    const d = makeDeps();
    const r = await fulfilPaidPayment(input, d);
    expect(r).toMatchObject({ ok: true, order: created });
    expect(d.createOrder).toHaveBeenCalledTimes(1);
    const arg = (d.createOrder as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(arg).toMatchObject({ razorpayPaymentId: "pay_1", amountPaise: 149900, currency: "INR", email: "asha@example.com" });
    expect(arg.shipping).toMatchObject({ name: "Asha Rao", pincode: "560038" });
  });

  it("refuses when Magic Checkout returned no valid delivery address, and creates nothing", async () => {
    const d = makeDeps({ order: { ...goodOrder, customer_details: undefined } });
    const r = await fulfilPaidPayment(input, d);
    expect(r).toMatchObject({ ok: false, reason: "shipping_missing", retryable: false });
    expect(d.createOrder).not.toHaveBeenCalled();
  });

  it("refuses when the order has no Shopify cart reference", async () => {
    const d = makeDeps({ order: { ...goodOrder, notes: {} } });
    const r = await fulfilPaidPayment(input, d);
    expect(r).toMatchObject({ ok: false, reason: "order_notes_invalid", retryable: false });
    expect(d.createOrder).not.toHaveBeenCalled();
  });

  it("refuses a payment that belongs to a different order", async () => {
    const r = await fulfilPaidPayment(input, makeDeps({ payment: { ...goodPayment, order_id: "order_OTHER" } }));
    expect(r).toMatchObject({ ok: false, reason: "payment_not_for_order" });
  });

  it("does not create an order for a payment that is not captured yet (retryable)", async () => {
    const d = makeDeps({ payment: { ...goodPayment, status: "authorized" } });
    const r = await fulfilPaidPayment(input, d);
    expect(r).toMatchObject({ ok: false, reason: "payment_not_captured", retryable: true });
    expect(d.createOrder).not.toHaveBeenCalled();
  });

  it("refuses when the paid amount differs from the order", async () => {
    const d = makeDeps({ payment: { ...goodPayment, amount: 100 } });
    const r = await fulfilPaidPayment(input, d);
    expect(r).toMatchObject({ ok: false, reason: "amount_mismatch", retryable: false });
    expect(d.createOrder).not.toHaveBeenCalled();
  });

  it("refuses when the Shopify cart total differs from the paid amount", async () => {
    const d = makeDeps({ cart: { ...goodCart, totalPaise: 1 } });
    const r = await fulfilPaidPayment(input, d);
    expect(r).toMatchObject({ ok: false, reason: "amount_mismatch" });
    expect(d.createOrder).not.toHaveBeenCalled();
  });

  it("refuses when the cart no longer exists", async () => {
    const r = await fulfilPaidPayment(input, makeDeps({ cart: null }));
    expect(r).toMatchObject({ ok: false, reason: "cart_missing", retryable: false });
  });

  it("reports a Shopify failure as retryable, so the payment is retried rather than lost", async () => {
    const d = makeDeps({ createOrder: async () => { throw new Error("Shopify is busy"); } });
    const r = await fulfilPaidPayment(input, d);
    expect(r).toMatchObject({ ok: false, reason: "shopify_error", retryable: true });
  });
});
