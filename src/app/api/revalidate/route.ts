import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function POST(req: NextRequest) {
  try {
    const token = req.nextUrl.searchParams.get("secret");
    const expectedSecret = process.env.REVALIDATION_SECRET_TOKEN;

    if (!expectedSecret || !token || token !== expectedSecret) {
      return NextResponse.json({ message: "Unauthorized: Invalid or missing secret token" }, { status: 401 });
    }

    // Revalidate storefront routes
    revalidatePath("/");
    revalidatePath("/collections/[handle]", "page");
    revalidatePath("/products/[handle]", "page");
    revalidatePath("/blogs");
    revalidatePath("/blogs/[handle]", "page");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({
      revalidated: true,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Revalidation error:", err);
    return NextResponse.json({ message: "Error revalidating" }, { status: 500 });
  }
}
