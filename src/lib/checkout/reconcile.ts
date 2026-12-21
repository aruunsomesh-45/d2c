import { adminGraphql } from "@/lib/shopify/admin";
import { decodeCheckoutNotes } from "./notes";
import { fetchRazorpayOrder, type RazorpayCredentials, type RazorpayPaymentEntity } from "@/lib/razorpay/api";
import { matchingOrders, readLedger } from "./paymentLedger";

type Financials = {
  cancelledAt: string | null;
  displayFinancialStatus: string;
  transactions: { authorizationCode: string | null; status: string; amountSet: {
    shopMoney: { amount: string; currencyCode: string }
  }}[];
};

export function checkFinancials(payment: RazorpayPaymentEntity, order: Financials) {
  const sales = order.transactions.filter(t => t.authorizationCode === payment.id && t.status === "SUCCESS");
  if (sales.length !== 1) return "transaction_count";
  const money = sales[0].amountSet.shopMoney;
  if (money.currencyCode !== payment.currency || Math.round(Number(money.amount)*100) !== payment.amount)
    return "transaction_amount";
  if (order.cancelledAt) return "cancelled_capture";
  if (payment.amount_refunded || payment.refund_status || payment.status === "refunded")
    return order.displayFinancialStatus === "REFUNDED" && payment.amount_refunded === payment.amount ? null : "refund_review";
  if (!["PAID","PARTIALLY_PAID"].includes(order.displayFinancialStatus)) return "financial_status";
  return null;
}

// Report only. A missing Shopify order is never by itself permission to submit a new sale.
export async function reconcilePayment(payment:RazorpayPaymentEntity, creds:RazorpayCredentials) {
  if (!payment.order_id || !["captured","refunded"].includes(payment.status)) return null;
  const order = await fetchRazorpayOrder(payment.order_id,creds);
  if (!decodeCheckoutNotes(order.notes)) return null;
  const matches = await matchingOrders(payment.id);
  if (matches.length > 1) return "duplicate_orders";
  const entry = await readLedger(payment.id,order.id);
  if (!matches.length) {
    if (entry.record?.state === "refunded" && payment.amount_refunded === payment.amount) return null;
    return entry.record?.reason ?? entry.record?.state ?? "missing_order";
  }
  if (entry.record && (entry.record.state !== "complete" || entry.record.order?.id !== matches[0].id))
    return "ledger_mismatch";
  const data = await adminGraphql<{order:Financials | null}>(`query CheckOrderPayment($id:ID!) {
    order(id:$id) { cancelledAt displayFinancialStatus
      transactions { authorizationCode status amountSet { shopMoney { amount currencyCode } } }
    }
  }`,{id:matches[0].id});
  return data.order ? checkFinancials(payment,data.order) : "missing_order";
}

export async function auditPayments(creds:RazorpayCredentials, now=Date.now()) {
  const to = Math.floor(now/1000)-900;
  const from = to - 48*3600;
  const auth = Buffer.from(creds.keyId+":"+creds.keySecret).toString("base64");
  let checked=0, issues=0;
  for(let skip=0;;skip+=100) {
    const response = await fetch(`https://api.razorpay.com/v1/payments?from=${from}&to=${to}&count=100&skip=${skip}`,{
      headers:{ Authorization:"Basic "+auth }, cache:"no-store",signal:AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error("Razorpay audit unavailable");
    const {items} = await response.json() as {items:RazorpayPaymentEntity[]};
    for(let i=0;i<items.length;i+=3) {
      await Promise.all(items.slice(i,i+3).map(async payment=>{
        const issue = await reconcilePayment(payment,creds).catch(()=>"lookup_failed");
        checked++;
        if(issue) {
          issues++;
          console.error("Checkout audit exception",payment.id,issue);
        }
      }));
    }
    if (items.length<100) return {checked,issues};
  }
}
