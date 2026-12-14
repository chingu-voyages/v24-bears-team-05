import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { cartItems, orderItems, orders } from "@/db/schema";
import {
  attachGuestCookie,
  resolveOrCreateIdentity,
} from "@/lib/auth";
import { getCartForIdentity, getOrdersForIdentity } from "@/lib/queries";

export const dynamic = "force-dynamic";

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter recipient name.").max(100),
  customerEmail: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(120),
  street: z.string().trim().min(3, "Please enter a street address.").max(150),
  city: z.string().trim().min(2, "Please enter a city.").max(80),
  state: z.string().trim().min(2, "Please enter a state or region.").max(40),
  postalCode: z.string().trim().min(3, "Please enter a postal code.").max(20),
});

function generateOrderNumber(): string {
  const num = Math.floor(1100 + Math.random() * 8800);
  return `BC-2026-${num}`;
}

export async function GET() {
  try {
    const identity = await resolveOrCreateIdentity();
    const list = await getOrdersForIdentity({
      user: identity.user,
      guestSessionId: identity.guestSessionId,
    });
    const res = NextResponse.json({ orders: list });
    if (identity.shouldSetGuestCookie) {
      attachGuestCookie(res, identity.guestSessionId);
    }
    return res;
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json(
      { error: "Failed to load orders" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const identity = await resolveOrCreateIdentity();
    const json = await request.json();
    const parsed = checkoutSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please complete all shipping fields.",
        },
        { status: 400 }
      );
    }

    const cart = await getCartForIdentity({
      user: identity.user,
      guestSessionId: identity.guestSessionId,
    });

    if (cart.items.length === 0) {
      return NextResponse.json(
        { error: "Your roastery bag is empty." },
        { status: 400 }
      );
    }

    const shippingAddress = `${parsed.data.street}, ${parsed.data.city}, ${parsed.data.state} ${parsed.data.postalCode}`;
    const db = getDb();

    // Ensure unique order number
    let orderNumber = generateOrderNumber();
    for (let attempt = 0; attempt < 5; attempt++) {
      const [dup] = await db
        .select({ id: orders.id })
        .from(orders)
        .where(eq(orders.orderNumber, orderNumber))
        .limit(1);
      if (!dup) break;
      orderNumber = generateOrderNumber();
    }

    const [createdOrder] = await db
      .insert(orders)
      .values({
        orderNumber,
        userId: identity.user?.id ?? null,
        sessionId: identity.guestSessionId,
        customerName: parsed.data.customerName,
        customerEmail: parsed.data.customerEmail,
        shippingAddress,
        subtotalCents: cart.rawSubtotalCents,
        discountCents: cart.discountCents,
        shippingCents: cart.shippingCents,
        totalCents: cart.totalCents,
        status: "roasted",
      })
      .returning();

    const createdItems = await db
      .insert(orderItems)
      .values(
        cart.items.map((item) => ({
          orderId: createdOrder.id,
          productId: item.productId,
          productName: item.productName,
          productSlug: item.productSlug,
          productImage: item.imagePath,
          roaster: item.roaster,
          size: item.size,
          grind: item.grind,
          purchaseType: item.purchaseType,
          cadenceWeeks: item.cadenceWeeks,
          quantity: item.quantity,
          unitPriceCents: item.unitPriceCents,
        }))
      )
      .returning();

    // Clear active cart after successful order
    const clearOwner = identity.user
      ? eq(cartItems.userId, identity.user.id)
      : eq(cartItems.sessionId, identity.guestSessionId);
    await db.delete(cartItems).where(clearOwner);

    const freshCart = await getCartForIdentity({
      user: identity.user,
      guestSessionId: identity.guestSessionId,
    });

    const res = NextResponse.json(
      {
        order: {
          ...createdOrder,
          items: createdItems,
          isSampleDemoOrder: false,
        },
        cart: freshCart,
      },
      { status: 201 }
    );
    if (identity.shouldSetGuestCookie) {
      attachGuestCookie(res, identity.guestSessionId);
    }
    return res;
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json(
      { error: "Failed to place order" },
      { status: 500 }
    );
  }
}
