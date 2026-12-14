import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { orders, products, reviews, users } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = getDb();
    const [p, r, o, u] = await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(products),
      db.select({ count: sql<number>`count(*)::int` }).from(reviews),
      db.select({ count: sql<number>`count(*)::int` }).from(orders),
      db.select({ count: sql<number>`count(*)::int` }).from(users),
    ]);

    return NextResponse.json({
      status: "ok",
      counts: {
        products: p[0]?.count ?? 0,
        reviews: r[0]?.count ?? 0,
        orders: o[0]?.count ?? 0,
        users: u[0]?.count ?? 0,
      },
    });
  } catch (err) {
    console.error("Health check error:", err);
    return NextResponse.json(
      { status: "error", message: "Database unavailable" },
      { status: 500 }
    );
  }
}
