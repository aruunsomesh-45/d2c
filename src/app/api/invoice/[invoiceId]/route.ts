import { NextRequest, NextResponse } from "next/server";
import { getInvoiceById } from "@/lib/invoice/invoiceRepository";
import { verifyInvoiceAccessToken } from "@/lib/invoice/security";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ invoiceId: string }> }
) {
  const { invoiceId } = await params;
  const token = req.nextUrl.searchParams.get("token") || req.headers.get("x-invoice-token");

  // Validate scoped token authorization to prevent invoice enumeration
  const auth = verifyInvoiceAccessToken(token, invoiceId);
  if (!auth.isValid) {
    return NextResponse.json(
      { error: "Access Denied", reason: auth.reason || "Unauthorized access token." },
      { status: 403 }
    );
  }

  const invoice = await getInvoiceById(invoiceId);
  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  return NextResponse.json({ invoice });
}
