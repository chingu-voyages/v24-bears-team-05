import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { products, reviews } from "@/db/schema";
import {
  attachGuestCookie,
  resolveOrCreateIdentity,
} from "@/lib/auth";
import { DEMO_GUEST_NAME } from "@/lib/coffee-constants";
import { getProductBySlugWithReviews } from "@/lib/queries";

export const dynamic = "force-dynamic";

const reviewSchema = z.object({
  authorName: z.string().trim().min(1).max(60).optional(),
  rating: z.coerce.number().int().min(1).max(5),
  brewMethod: z.enum([
    "Chemex",
    "AeroPress",
    "Pour Over",
    "Espresso",
    "French Press",
    "Drip",
  ]),
  body: z.string().trim().min(5, "Please share at least a brief tasting note.").max(800),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const identity = await resolveOrCreateIdentity();
    const json = await request.json();
    const parsed = reviewSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Invalid tasting review input",
        },
        { status: 400 }
      );
    }

    const db = getDb();
    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.slug, slug))
      .limit(1);

    if (!product) {
      return NextResponse.json({ error: "Coffee not found" }, { status: 404 });
    }

    const authorName =
      parsed.data.authorName?.trim() ||
      identity.user?.name ||
      DEMO_GUEST_NAME;

    const [created] = await db
      .insert(reviews)
      .values({
        productId: product.id,
        userId: identity.user?.id ?? null,
        authorName,
        rating: parsed.data.rating,
        brewMethod: parsed.data.brewMethod,
        body: parsed.data.body,
      })
      .returning();

    const updated = await getProductBySlugWithReviews(slug);

    const res = NextResponse.json(
      {
        review: created,
        avgRating: updated?.product.avgRating ?? parsed.data.rating,
        reviewCount: updated?.product.reviewCount ?? 1,
      },
      { status: 201 }
    );
    if (identity.shouldSetGuestCookie) {
      attachGuestCookie(res, identity.guestSessionId);
    }
    return res;
  } catch (err) {
    console.error("POST /api/products/[slug]/reviews error:", err);
    return NextResponse.json(
      { error: "Failed to post tasting review" },
      { status: 500 }
    );
  }
}
