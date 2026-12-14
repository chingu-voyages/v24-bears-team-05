import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { cartItems, products } from "@/db/schema";
import {
  attachGuestCookie,
  resolveOrCreateIdentity,
} from "@/lib/auth";
import {
  BAG_SIZES,
  GRIND_OPTIONS,
  PURCHASE_TYPES,
  getUnitPriceCents,
} from "@/lib/coffee-constants";
import { getCartForIdentity } from "@/lib/queries";

export const dynamic = "force-dynamic";

const addToCartSchema = z.object({
  productId: z.coerce.number().int().positive().optional(),
  productSlug: z.string().trim().min(1).optional(),
  size: z.enum(BAG_SIZES).default("10oz"),
  grind: z.enum(GRIND_OPTIONS).default("Whole Bean"),
  purchaseType: z.enum(PURCHASE_TYPES).default("one_time"),
  cadenceWeeks: z.coerce.number().int().min(1).max(8).nullable().optional(),
  quantity: z.coerce.number().int().min(1).max(20).default(1),
});

export async function GET() {
  try {
    const identity = await resolveOrCreateIdentity();
    const cart = await getCartForIdentity({
      user: identity.user,
      guestSessionId: identity.guestSessionId,
    });
    const res = NextResponse.json({ cart });
    if (identity.shouldSetGuestCookie) {
      attachGuestCookie(res, identity.guestSessionId);
    }
    return res;
  } catch (err) {
    console.error("GET /api/cart error:", err);
    return NextResponse.json(
      { error: "Failed to load bag" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const identity = await resolveOrCreateIdentity();
    const json = await request.json();
    const parsed = addToCartSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid bag item" },
        { status: 400 }
      );
    }

    const { productId, productSlug, size, grind, purchaseType, quantity } =
      parsed.data;
    const cadenceWeeks =
      purchaseType === "subscription" ? parsed.data.cadenceWeeks || 2 : null;

    if (!productId && !productSlug) {
      return NextResponse.json(
        { error: "Product ID or slug is required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const [product] = await db
      .select()
      .from(products)
      .where(
        productId ? eq(products.id, productId) : eq(products.slug, productSlug!)
      )
      .limit(1);

    if (!product) {
      return NextResponse.json({ error: "Coffee not found" }, { status: 404 });
    }

    const unitPriceCents = getUnitPriceCents(product, size, purchaseType);

    const ownerMatch = identity.user
      ? eq(cartItems.userId, identity.user.id)
      : and(
          eq(cartItems.sessionId, identity.guestSessionId),
          isNull(cartItems.userId)
        );

    const cadenceMatch =
      cadenceWeeks === null
        ? isNull(cartItems.cadenceWeeks)
        : eq(cartItems.cadenceWeeks, cadenceWeeks);

    const [existing] = await db
      .select()
      .from(cartItems)
      .where(
        and(
          ownerMatch,
          eq(cartItems.productId, product.id),
          eq(cartItems.size, size),
          eq(cartItems.grind, grind),
          eq(cartItems.purchaseType, purchaseType),
          cadenceMatch
        )
      )
      .limit(1);

    if (existing) {
      await db
        .update(cartItems)
        .set({
          quantity: Math.min(20, existing.quantity + quantity),
          unitPriceCents,
          updatedAt: new Date(),
        })
        .where(eq(cartItems.id, existing.id));
    } else {
      await db.insert(cartItems).values({
        sessionId: identity.guestSessionId,
        userId: identity.user?.id ?? null,
        productId: product.id,
        size,
        grind,
        purchaseType,
        cadenceWeeks,
        quantity,
        unitPriceCents,
        updatedAt: new Date(),
      });
    }

    const cart = await getCartForIdentity({
      user: identity.user,
      guestSessionId: identity.guestSessionId,
    });

    const res = NextResponse.json({ cart }, { status: 201 });
    if (identity.shouldSetGuestCookie) {
      attachGuestCookie(res, identity.guestSessionId);
    }
    return res;
  } catch (err) {
    console.error("POST /api/cart error:", err);
    return NextResponse.json(
      { error: "Failed to add coffee to bag" },
      { status: 500 }
    );
  }
}
