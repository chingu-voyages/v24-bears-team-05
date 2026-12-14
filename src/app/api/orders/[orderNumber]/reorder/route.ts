import { NextResponse } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { cartItems, orderItems, orders, products } from "@/db/schema";
import {
  attachGuestCookie,
  resolveOrCreateIdentity,
} from "@/lib/auth";
import {
  getUnitPriceCents,
  type BagSize,
  type PurchaseType,
} from "@/lib/coffee-constants";
import { getCartForIdentity } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await context.params;
    const identity = await resolveOrCreateIdentity();
    const db = getDb();

    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.orderNumber, orderNumber))
      .limit(1);

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id));

    if (items.length === 0) {
      return NextResponse.json(
        { error: "Order contains no items to reorder" },
        { status: 400 }
      );
    }

    const allProducts = await db.select().from(products);
    const productById = new Map(allProducts.map((p) => [p.id, p]));

    const ownerMatch = identity.user
      ? eq(cartItems.userId, identity.user.id)
      : and(
          eq(cartItems.sessionId, identity.guestSessionId),
          isNull(cartItems.userId)
        );

    for (const item of items) {
      const prod = productById.get(item.productId);
      if (!prod) continue;

      const size = item.size as BagSize;
      const purchaseType = (
        item.purchaseType === "subscription" ? "subscription" : "one_time"
      ) as PurchaseType;
      const cadenceWeeks =
        purchaseType === "subscription" ? item.cadenceWeeks || 2 : null;
      const unitPriceCents = getUnitPriceCents(prod, size, purchaseType);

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
            eq(cartItems.productId, prod.id),
            eq(cartItems.size, size),
            eq(cartItems.grind, item.grind),
            eq(cartItems.purchaseType, purchaseType),
            cadenceMatch
          )
        )
        .limit(1);

      if (existing) {
        await db
          .update(cartItems)
          .set({
            quantity: Math.min(20, existing.quantity + item.quantity),
            unitPriceCents,
            updatedAt: new Date(),
          })
          .where(eq(cartItems.id, existing.id));
      } else {
        await db.insert(cartItems).values({
          sessionId: identity.guestSessionId,
          userId: identity.user?.id ?? null,
          productId: prod.id,
          size,
          grind: item.grind,
          purchaseType,
          cadenceWeeks,
          quantity: item.quantity,
          unitPriceCents,
          updatedAt: new Date(),
        });
      }
    }

    const cart = await getCartForIdentity({
      user: identity.user,
      guestSessionId: identity.guestSessionId,
    });

    const res = NextResponse.json({ cart, reorderedFrom: orderNumber });
    if (identity.shouldSetGuestCookie) {
      attachGuestCookie(res, identity.guestSessionId);
    }
    return res;
  } catch (err) {
    console.error("POST /api/orders/[orderNumber]/reorder error:", err);
    return NextResponse.json(
      { error: "Failed to reorder items" },
      { status: 500 }
    );
  }
}
