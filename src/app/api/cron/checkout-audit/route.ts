import { auditPayments } from "@/lib/checkout/reconcile";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(request: Request) {
  const { CRON_SECRET:secret, RAZORPAY_KEY_ID:keyId, RAZORPAY_KEY_SECRET:keySecret } = process.env;
  if (!secret || request.headers.get("authorization") !== "Bearer "+secret)
    return new Response(null,{status:401});
  if (!keyId || !keySecret) return new Response(null,{status:503});
  try {
    const report = await auditPayments({keyId,keySecret});
    return Response.json(report,{status:report.issues ? 500 : 200});
  } catch {
    console.error("Daily checkout audit incomplete");
    return new Response(null,{status:503});
  }
}
