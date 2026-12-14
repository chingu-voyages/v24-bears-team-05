import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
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
  type BagSize,
  type PurchaseType,
} from "@/lib/coffee-constants";
import { getCartForIdentity } from "@/lib/queries";

export const dynamic = "force-dynamic";

const patchCartSchema = z.object({
  quantity: z.coerce.number().int().min(0).max(20).optional(),
  size: z.enum(BAG_SIZES).optional(),
  grind: z.enum(GRIND_OPTIONS).optional(),
  purchaseType: z.enum(PURCHASE_TYPES).optional(),
  cadenceWeeks: z.coerce.number().int().min(1).max(8).nullable().optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const itemId = Number(id);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      return NextResponse.json({ error: "Invalid item id" }, { status: 400 });
    }

    const identity = await resolveOrCreateIdentity();
    const json = await request.json();
    const parsed = patchCartSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update" },
        { status: 400 }
      );
    }

    const db = getDb();
    const ownerCheck = identity.user
      ? eq(cartItems.userId, identity.user.id)
      : eq(cartItems.sessionId, identity.guestSessionId);

    const [existing] = await db
      .select()
      .from(cartItems)
      .where(and(eq(cartItems.id, itemId), ownerCheck))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Bag item not found" },
        { status: 404 }
      );
    }

    if (parsed.data.quantity !== undefined && parsed.data.quantity <= 0) {
      await db.delete(cartItems).where(eq(cartItems.id, existing.id));
    } else {
      const [product] = await db
        .select()
        .from(products)
        .where(eq(products.id, existing.productId))
        .limit(1);

      const nextSize = (parsed.data.size ?? existing.size) as BagSize;
      const nextGrind = parsed.data.grind ?? existing.grind;
      const nextPurchaseType = (parsed.data.purchaseType ??
        existing.purchaseType) as PurchaseType;
      const nextCadence =
        nextPurchaseType === "subscription"
          ? parsed.data.cadenceWeeks ?? existing.cadenceWeeks ?? 2
          : null;
      const nextQuantity = parsed.data.quantity ?? existing.quantity;
      const nextUnitPrice = product
        ? getUnitPriceCents(product, nextSize, nextPurchaseType)
        : existing.unitPriceCents;

      await db
        .update(cartItems)
        .set({
          size: nextSize,
          grind: nextGrind,
          purchaseType: nextPurchaseType,
          cadenceWeeks: nextCadence,
          quantity: nextQuantity,
          unitPriceCents: nextUnitPrice,
          updatedAt: new Date(),
        })
        .where(eq(cartItems.id, existing.id));
    }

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
    console.error("PATCH /api/cart/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update bag item" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const itemId = Number(id);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      return NextResponse.json({ error: "Invalid item id" }, { status: 400 });
    }

    const identity = await resolveOrCreateIdentity();
    const db = getDb();
    const ownerCheck = identity.user
      ? eq(cartItems.userId, identity.user.id)
      : eq(cartItems.sessionId, identity.guestSessionId);

    await db
      .delete(cartItems)
      .where(and(eq(cartItems.id, itemId), ownerCheck));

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
    console.error("DELETE /api/cart/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to remove bag item" },
      { status: 500 }
    );
  }
}
