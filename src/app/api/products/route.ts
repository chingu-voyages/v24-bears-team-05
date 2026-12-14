import { NextRequest, NextResponse } from "next/server";
import { getAllProductsWithStats } from "@/lib/queries";
import { getRoastLabel } from "@/lib/coffee-constants";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const roaster = searchParams.get("roaster");
    const origin = searchParams.get("origin");
    const roast = searchParams.get("roast");
    const decaf = searchParams.get("decaf");
    const q = searchParams.get("q")?.trim().toLowerCase();
    const sort = searchParams.get("sort") || "featured";

    let list = await getAllProductsWithStats();

    if (roaster && roaster !== "All") {
      list = list.filter((p) => p.roaster === roaster);
    }
    if (origin && origin !== "All") {
      list = list.filter((p) => p.origin === origin);
    }
    if (roast && roast !== "All") {
      list = list.filter(
        (p) => getRoastLabel(p.roastScale).toLowerCase() === roast.toLowerCase()
      );
    }
    if (decaf === "true") {
      list = list.filter((p) => p.decaf);
    }
    if (q) {
      list = list.filter((p) => {
        const haystack = [
          p.name,
          p.roaster,
          p.origin,
          p.region,
          p.process,
          ...p.tastingNotes,
          p.description,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      });
    }

    if (sort === "price_asc") {
      list.sort((a, b) => a.price10ozCents - b.price10ozCents);
    } else if (sort === "price_desc") {
      list.sort((a, b) => b.price10ozCents - a.price10ozCents);
    } else if (sort === "rating") {
      list.sort(
        (a, b) => b.avgRating - a.avgRating || b.reviewCount - a.reviewCount
      );
    } else if (sort === "modern") {
      list.sort((a, b) => b.roastScale - a.roastScale);
    }

    return NextResponse.json({ products: list });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json(
      { error: "Failed to load coffees" },
      { status: 500 }
    );
  }
}
