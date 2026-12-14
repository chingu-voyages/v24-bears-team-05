import { desc, eq, inArray, or, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  cartItems,
  orderItems,
  orders,
  products,
  reviews,
  type OrderItemRow,
  type OrderRow,
  type ReviewRow,
} from "@/db/schema";
import {
  DEMO_GUEST_SESSION_ID,
  FREE_SHIPPING_THRESHOLD_CENTS,
  STANDARD_SHIPPING_CENTS,
  getBasePriceForSize,
  type BagSize,
  type ProductWithStats,
} from "./coffee-constants";
import type { SessionIdentity } from "./auth";

export async function getAllProductsWithStats(): Promise<ProductWithStats[]> {
  const db = getDb();
  const [allProducts, reviewAgg] = await Promise.all([
    db.select().from(products).orderBy(products.id),
    db
      .select({
        productId: reviews.productId,
        avgRating: sql<number>`coalesce(round(avg(${reviews.rating})::numeric, 1), 5.0)::float`,
        reviewCount: sql<number>`count(*)::int`,
      })
      .from(reviews)
      .groupBy(reviews.productId),
  ]);

  const statsMap = new Map(reviewAgg.map((r) => [r.productId, r]));

  return allProducts.map((p) => {
    const stats = statsMap.get(p.id);
    return {
      ...p,
      avgRating: stats ? Number(stats.avgRating) : 5.0,
      reviewCount: stats ? Number(stats.reviewCount) : 0,
    };
  });
}

export async function getProductBySlugWithReviews(slug: string): Promise<{
  product: ProductWithStats;
  reviews: ReviewRow[];
  related: ProductWithStats[];
} | null> {
  const all = await getAllProductsWithStats();
  const product = all.find((p) => p.slug === slug);
  if (!product) return null;

  const db = getDb();
  const productReviews = await db
    .select()
    .from(reviews)
    .where(eq(reviews.productId, product.id))
    .orderBy(desc(reviews.createdAt), desc(reviews.id));

  // Suggest 3 varied coffees (different origins/roasters preferred)
  const related = all
    .filter((p) => p.id !== product.id)
    .sort((a, b) => {
      const aDiff = (a.roaster !== product.roaster ? 2 : 0) + (a.origin !== product.origin ? 1 : 0);
      const bDiff = (b.roaster !== product.roaster ? 2 : 0) + (b.origin !== product.origin ? 1 : 0);
      return bDiff - aDiff;
    })
    .slice(0, 3);

  return { product, reviews: productReviews, related };
}

export interface HydratedCartItem {
  id: number;
  productId: number;
  productSlug: string;
  productName: string;
  roaster: string;
  origin: string;
  imagePath: string;
  accentColor: string;
  size: BagSize;
  grind: string;
  purchaseType: "one_time" | "subscription";
  cadenceWeeks: number | null;
  quantity: number;
  baseUnitPriceCents: number;
  unitPriceCents: number;
  lineTotalCents: number;
  lineDiscountCents: number;
}

export interface CartSummary {
  items: HydratedCartItem[];
  itemCount: number;
  rawSubtotalCents: number;
  discountCents: number;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  freeShippingThresholdCents: number;
  freeShippingRemainingCents: number;
}

export async function getCartForIdentity(
  identity: SessionIdentity
): Promise<CartSummary> {
  if (!identity.user && !identity.guestSessionId) {
    return emptyCartSummary();
  }

  const db = getDb();
  const whereClause = identity.user
    ? eq(cartItems.userId, identity.user.id)
    : eq(cartItems.sessionId, identity.guestSessionId!);

  const rows = await db
    .select({
      cartItem: cartItems,
      product: products,
    })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .where(whereClause)
    .orderBy(desc(cartItems.updatedAt), desc(cartItems.id));

  if (rows.length === 0) {
    return emptyCartSummary();
  }

  let itemCount = 0;
  let rawSubtotalCents = 0;
  let discountCents = 0;
  let subtotalCents = 0;

  const items: HydratedCartItem[] = rows.map(({ cartItem, product }) => {
    const size = cartItem.size as BagSize;
    const baseUnitPriceCents = getBasePriceForSize(product, size);
    const unitPriceCents = cartItem.unitPriceCents;
    const lineRaw = baseUnitPriceCents * cartItem.quantity;
    const lineTotal = unitPriceCents * cartItem.quantity;
    const lineDiscount = Math.max(0, lineRaw - lineTotal);

    itemCount += cartItem.quantity;
    rawSubtotalCents += lineRaw;
    subtotalCents += lineTotal;
    discountCents += lineDiscount;

    return {
      id: cartItem.id,
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      roaster: product.roaster,
      origin: product.origin,
      imagePath: product.imagePath,
      accentColor: product.accentColor,
      size,
      grind: cartItem.grind,
      purchaseType:
        cartItem.purchaseType === "subscription" ? "subscription" : "one_time",
      cadenceWeeks: cartItem.cadenceWeeks,
      quantity: cartItem.quantity,
      baseUnitPriceCents,
      unitPriceCents,
      lineTotalCents: lineTotal,
      lineDiscountCents: lineDiscount,
    };
  });

  const shippingCents =
    subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS
      ? 0
      : STANDARD_SHIPPING_CENTS;
  const totalCents = subtotalCents + shippingCents;
  const freeShippingRemainingCents = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_CENTS - subtotalCents
  );

  return {
    items,
    itemCount,
    rawSubtotalCents,
    discountCents,
    subtotalCents,
    shippingCents,
    totalCents,
    freeShippingThresholdCents: FREE_SHIPPING_THRESHOLD_CENTS,
    freeShippingRemainingCents,
  };
}

function emptyCartSummary(): CartSummary {
  return {
    items: [],
    itemCount: 0,
    rawSubtotalCents: 0,
    discountCents: 0,
    subtotalCents: 0,
    shippingCents: 0,
    totalCents: 0,
    freeShippingThresholdCents: FREE_SHIPPING_THRESHOLD_CENTS,
    freeShippingRemainingCents: FREE_SHIPPING_THRESHOLD_CENTS,
  };
}

export interface OrderWithItems extends OrderRow {
  items: OrderItemRow[];
  isSampleDemoOrder: boolean;
}

export async function getOrdersForIdentity(
  identity: SessionIdentity
): Promise<OrderWithItems[]> {
  const db = getDb();

  let orderRows: OrderRow[];
  if (identity.user && !identity.user.isDemo) {
    orderRows = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, identity.user.id))
      .orderBy(desc(orders.createdAt), desc(orders.id));
  } else {
    // Guest Roaster Pass or Demo Roaster: show this browser's guest orders + seeded demo order
    const sessionConditions = [eq(orders.sessionId, DEMO_GUEST_SESSION_ID)];
    if (identity.guestSessionId) {
      sessionConditions.push(eq(orders.sessionId, identity.guestSessionId));
    }
    if (identity.user?.id) {
      sessionConditions.push(eq(orders.userId, identity.user.id));
    }
    orderRows = await db
      .select()
      .from(orders)
      .where(or(...sessionConditions))
      .orderBy(desc(orders.createdAt), desc(orders.id));
  }

  if (orderRows.length === 0) return [];

  const orderIds = orderRows.map((o) => o.id);
  const allItems = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, orderIds))
    .orderBy(orderItems.id);

  const itemsByOrder = new Map<number, OrderItemRow[]>();
  for (const item of allItems) {
    const existing = itemsByOrder.get(item.orderId) || [];
    existing.push(item);
    itemsByOrder.set(item.orderId, existing);
  }

  return orderRows.map((o) => ({
    ...o,
    items: itemsByOrder.get(o.id) || [],
    isSampleDemoOrder: o.orderNumber === "BC-2026-1001",
  }));
}
