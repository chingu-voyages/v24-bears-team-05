import { NextResponse } from "next/server";
import { getProductBySlugWithReviews } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const data = await getProductBySlugWithReviews(slug);
    if (!data) {
      return NextResponse.json({ error: "Coffee not found" }, { status: 404 });
    }
    return NextResponse.json(data);
  } catch (err) {
    console.error("GET /api/products/[slug] error:", err);
    return NextResponse.json(
      { error: "Failed to load coffee profile" },
      { status: 500 }
    );
  }
}
