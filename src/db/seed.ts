import { config } from "dotenv";
config({ path: ".env.local" });
config();

import bcrypt from "bcryptjs";
import { eq, sql } from "drizzle-orm";
import { getDb } from "./index";
import { users, products, orders, orderItems, reviews } from "./schema";
import {
  DEMO_GUEST_EMAIL,
  DEMO_GUEST_NAME,
  DEMO_GUEST_SESSION_ID,
} from "../lib/coffee-constants";

const SEED_PRODUCTS = [
  {
    slug: "bear-kenya-bungoma",
    name: "Bungoma",
    roaster: "Bear Coffee",
    origin: "Kenya",
    region: "Mount Elgon, Bungoma County",
    process: "Washed",
    elevation: "1,850m",
    decaf: false,
    roastScale: 4,
    tastingNotes: ["Brown Sugar", "Lemon", "Melon"],
    description:
      "Grown on the volcanic foothills of Mount Elgon and double-washed in crisp mountain spring water, Bungoma opens with sparkling Meyer lemon zest, honeydew sweetness, and a lingering brown sugar finish that sings through Chemex paper filters.",
    accentColor: "#D6C5AE",
    imagePath: "/images/coffees/bear-kenya-bungoma.webp",
    price10ozCents: 1800,
    price2lbCents: 2200,
    price5lbCents: 3200,
    recommendedBrew: "chemex",
    inStock: true,
  },
  {
    slug: "bear-mexico-chiapas",
    name: "Chiapas",
    roaster: "Bear Coffee",
    origin: "Mexico",
    region: "Sierra Madre de Chiapas",
    process: "Black Honey",
    elevation: "1,600m",
    decaf: false,
    roastScale: 2,
    tastingNotes: ["Dark Chocolate", "Cane Sugar", "Plum"],
    description:
      "Slow-dried on raised beds with mucilage intact in the Sierra Madre highlands, this black honey lot pours syrupy dark chocolate, raw cane sugar, and ripe orchard plum. Comforting as an espresso, luscious in an AeroPress.",
    accentColor: "#6B729E",
    imagePath: "/images/coffees/bear-mexico-chiapas.webp",
    price10ozCents: 2000,
    price2lbCents: 2400,
    price5lbCents: 3400,
    recommendedBrew: "aeropress",
    inStock: true,
  },
  {
    slug: "bear-peru-la_tierra",
    name: "San Martin Decaf",
    roaster: "Bear Coffee",
    origin: "Peru",
    region: "San Martin, Amazonas",
    process: "Swiss Water Decaf",
    elevation: "1,500m",
    decaf: true,
    roastScale: 2,
    tastingNotes: ["Brown Sugar", "Pecan Pie", "Maple"],
    description:
      "Chemical-free Swiss Water decaffeination preserves every ounce of origin terroir from San Martin's shade-grown smallholder farms. Expect warm roasted pecan pie, amber maple syrup, and velvety brown sugar sweetness for late-night rituals.",
    accentColor: "#E08B97",
    imagePath: "/images/coffees/bear-peru-la_tierra.webp",
    price10ozCents: 2200,
    price2lbCents: 2700,
    price5lbCents: 4000,
    recommendedBrew: "pourover",
    inStock: true,
  },
  {
    slug: "geckos-ethiopia-bensa_shantawene",
    name: "Bensa Shantawene",
    roaster: "Geckos",
    origin: "Ethiopia",
    region: "Sidama, Bensa Highlands",
    process: "Natural",
    elevation: "2,150m",
    decaf: false,
    roastScale: 5,
    tastingNotes: ["Peach Tea", "Hibiscus", "Floral"],
    description:
      "Harvested above 2,100 meters in Sidama's legendary Shantawene village and sun-dried whole in the cherry, this luminous modern natural layers juicy white peach tea, ruby hibiscus blossom, and jasmine aromatics.",
    accentColor: "#9B7AB8",
    imagePath: "/images/coffees/geckos-ethiopia-bensa_shantawene.webp",
    price10ozCents: 1500,
    price2lbCents: 2000,
    price5lbCents: 2900,
    recommendedBrew: "chemex",
    inStock: true,
  },
  {
    slug: "geckos-rwanda-nyaruguru",
    name: "Nyaruguru",
    roaster: "Geckos",
    origin: "Rwanda",
    region: "Southern Province, Nyaruguru",
    process: "Washed",
    elevation: "1,900m",
    decaf: false,
    roastScale: 3,
    tastingNotes: ["Bing Cherry", "Black Tea", "Dark Chocolate"],
    description:
      "Built for drop-in guests, quiet mornings, and unhurried conversations. Sweet Bing cherry brightness and silky Ceylon black tea petals settle effortlessly into a rich dark chocolate finish.",
    accentColor: "#8DB968",
    imagePath: "/images/coffees/geckos-rwanda-nyaruguru.webp",
    price10ozCents: 1700,
    price2lbCents: 2200,
    price5lbCents: 3600,
    recommendedBrew: "chemex",
    inStock: true,
  },
  {
    slug: "geckos-honduras-decaf_honduras",
    name: "El Paraiso Decaf",
    roaster: "Geckos",
    origin: "Honduras",
    region: "El Paraiso Highlands",
    process: "Mountain Water Decaf",
    elevation: "1,450m",
    decaf: true,
    roastScale: 2,
    tastingNotes: ["Chocolate", "Marshmallow", "Cherry"],
    description:
      "Decaffeinated gently using glacial mountain water from Pico de Orizaba, El Paraiso drinks like a decadent fireside treat — creamy milk chocolate, toasted marshmallow body, and a lively maraschino cherry pop.",
    accentColor: "#7AB36B",
    imagePath: "/images/coffees/geckos-honduras-decaf_honduras.webp",
    price10ozCents: 2000,
    price2lbCents: 2500,
    price5lbCents: 4000,
    recommendedBrew: "aeropress",
    inStock: true,
  },
  {
    slug: "tucan-mexico-paraiso_mexicano",
    name: "Paraiso Mexicano",
    roaster: "Tucans",
    origin: "Mexico",
    region: "Oaxaca & Veracruz",
    process: "Washed",
    elevation: "1,550m",
    decaf: false,
    roastScale: 2,
    tastingNotes: ["Cocoa", "Cane Sugar", "Maple"],
    description:
      "A benchmark daily drinker from family-run mountain estates in southern Mexico. Clean washed processing highlights Dutch-process cocoa, caramelized cane sugar, and warm maple sweetness with zero sharp edges.",
    accentColor: "#6BA8B8",
    imagePath: "/images/coffees/tucan-mexico-paraiso_mexicano.webp",
    price10ozCents: 1800,
    price2lbCents: 2200,
    price5lbCents: 3500,
    recommendedBrew: "pourover",
    inStock: true,
  },
  {
    slug: "tucan-ethiopia-ethiopia_raro",
    name: "Ethiopia Raro",
    roaster: "Tucans",
    origin: "Ethiopia",
    region: "Guji Zone, Oromia",
    process: "Natural",
    elevation: "2,100m",
    decaf: false,
    roastScale: 5,
    tastingNotes: ["Raspberry", "Mango", "Peach"],
    description:
      "Unapologetically fruit-forward and electric in the cup. High-elevation Guji cherries dry slowly under equatorial sun to produce bursting wild raspberry jam, ripe Alphonso mango, and nectar-sweet yellow peach.",
    accentColor: "#E5CE67",
    imagePath: "/images/coffees/tucan-ethiopia-ethiopia_raro.webp",
    price10ozCents: 2200,
    price2lbCents: 2600,
    price5lbCents: 3700,
    recommendedBrew: "pourover",
    inStock: true,
  },
  {
    slug: "tucan-east_timor-tropical_weather",
    name: "Tropical Weather",
    roaster: "Tucans",
    origin: "East Timor",
    region: "Ermera District",
    process: "Wet-Hulled",
    elevation: "1,650m",
    decaf: false,
    roastScale: 1,
    tastingNotes: ["Dark Chocolate", "Molasses", "Marshmallow"],
    description:
      "Cultivated in the mist-wrapped Ermera mountains of East Timor and traditionally wet-hulled for heavy, enveloping body. Deep bittersweet chocolate, slow-cooked molasses, and soft marshmallow round out our boldest traditional roast.",
    accentColor: "#99B568",
    imagePath: "/images/coffees/tucan-east_timor-tropical_weather.webp",
    price10ozCents: 1800,
    price2lbCents: 2500,
    price5lbCents: 3600,
    recommendedBrew: "aeropress",
    inStock: true,
  },
];

const SEED_REVIEWS: Array<{
  slug: string;
  authorName: string;
  rating: number;
  brewMethod: string;
  body: string;
  daysAgo: number;
}> = [
  {
    slug: "bear-kenya-bungoma",
    authorName: "Clara T.",
    rating: 5,
    brewMethod: "Chemex",
    body: "That lemon-melon clarity on the Chemex at 1:15 is unreal. Roasted 3 days before it landed on my doorstep and bloomed like a dream.",
    daysAgo: 4,
  },
  {
    slug: "bear-kenya-bungoma",
    authorName: "Marcus V.",
    rating: 5,
    brewMethod: "Pour Over",
    body: "Bright without ever feeling sour — as it cools to sipping temperature the brown sugar sweetness completely takes over.",
    daysAgo: 11,
  },
  {
    slug: "bear-mexico-chiapas",
    authorName: "Devon R.",
    rating: 5,
    brewMethod: "AeroPress",
    body: "My go-to morning AeroPress bag. Syrupy dark chocolate body and a subtle stone-fruit sweetness that cuts nicely through oat milk.",
    daysAgo: 6,
  },
  {
    slug: "bear-mexico-chiapas",
    authorName: "Sora K.",
    rating: 4,
    brewMethod: "Espresso",
    body: "Pulled at 1:2 in 29 seconds — super thick crema, rich plum sweetness, zero harsh bitterness.",
    daysAgo: 15,
  },
  {
    slug: "bear-peru-la_tierra",
    authorName: "Elena P.",
    rating: 5,
    brewMethod: "Pour Over",
    body: "Finally a decaf that tastes like a flagship single origin. Legit pecan pie and maple aromatics after dinner.",
    daysAgo: 5,
  },
  {
    slug: "geckos-ethiopia-bensa_shantawene",
    authorName: "Theo N.",
    rating: 5,
    brewMethod: "Chemex",
    body: "Smells like opening a tin of white peach oolong tea. Easily my favorite modern light roast in the Bear Coffee lineup.",
    daysAgo: 3,
  },
  {
    slug: "geckos-ethiopia-bensa_shantawene",
    authorName: "Priya S.",
    rating: 5,
    brewMethod: "Pour Over",
    body: "Incredible floral lift and hibiscus finish. Even better brewed iced as a Japanese flash-brew pour over!",
    daysAgo: 9,
  },
  {
    slug: "geckos-rwanda-nyaruguru",
    authorName: "Julian M.",
    rating: 5,
    brewMethod: "Chemex",
    body: "The definition of a balanced crowd-pleaser. Black cherry upfront, black tea silkiness, chocolate landing.",
    daysAgo: 7,
  },
  {
    slug: "geckos-honduras-decaf_honduras",
    authorName: "Nadia W.",
    rating: 5,
    brewMethod: "AeroPress",
    body: "Smooth marshmallow texture with a cozy chocolate finish. Zero chalky decaf aftertaste.",
    daysAgo: 8,
  },
  {
    slug: "tucan-mexico-paraiso_mexicano",
    authorName: "Ben H.",
    rating: 5,
    brewMethod: "Pour Over",
    body: "Subscribed to 2lbs every two weeks. Consistently sweet cocoa and maple cup after cup — never misses.",
    daysAgo: 10,
  },
  {
    slug: "tucan-ethiopia-ethiopia_raro",
    authorName: "Amina L.",
    rating: 5,
    brewMethod: "Pour Over",
    body: "Wild raspberry and mango explosion right out of the grinder. If you love natural Ethiopians, grab the 2lb bag.",
    daysAgo: 2,
  },
  {
    slug: "tucan-east_timor-tropical_weather",
    authorName: "Owen G.",
    rating: 5,
    brewMethod: "French Press",
    body: "Heavy, comforting, deeply chocolaty without tasting burnt or smoky. Phenomenal traditional dark-leaning single origin.",
    daysAgo: 12,
  },
];

async function seed() {
  const db = getDb();
  console.log("Seeding Bear Coffee database...");

  // 1. Seed Demo Guest Roaster user (idempotent)
  const demoPasswordHash = await bcrypt.hash("roasterpass", 10);
  await db
    .insert(users)
    .values({
      email: DEMO_GUEST_EMAIL,
      passwordHash: demoPasswordHash,
      name: DEMO_GUEST_NAME,
      isDemo: true,
    })
    .onConflictDoNothing({ target: users.email });

  const [demoUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, DEMO_GUEST_EMAIL))
    .limit(1);

  // 2. Seed all 9 coffees (idempotent upsert on slug)
  for (const item of SEED_PRODUCTS) {
    await db
      .insert(products)
      .values(item)
      .onConflictDoUpdate({
        target: products.slug,
        set: {
          name: item.name,
          roaster: item.roaster,
          origin: item.origin,
          region: item.region,
          process: item.process,
          elevation: item.elevation,
          decaf: item.decaf,
          roastScale: item.roastScale,
          tastingNotes: item.tastingNotes,
          description: item.description,
          accentColor: item.accentColor,
          imagePath: item.imagePath,
          price10ozCents: item.price10ozCents,
          price2lbCents: item.price2lbCents,
          price5lbCents: item.price5lbCents,
          recommendedBrew: item.recommendedBrew,
          inStock: item.inStock,
        },
      });
  }

  const allProducts = await db.select().from(products);
  const productBySlug = new Map(allProducts.map((p) => [p.slug, p]));

  // 3. Seed 12 realistic community tasting reviews (idempotent check by productId + authorName)
  const existingReviews = await db.select().from(reviews);
  const existingReviewKeys = new Set(
    existingReviews.map((r) => `${r.productId}::${r.authorName}`)
  );

  for (const rev of SEED_REVIEWS) {
    const prod = productBySlug.get(rev.slug);
    if (!prod) continue;
    const key = `${prod.id}::${rev.authorName}`;
    if (existingReviewKeys.has(key)) continue;

    const createdAt = new Date(Date.now() - rev.daysAgo * 24 * 60 * 60 * 1000);
    await db.insert(reviews).values({
      productId: prod.id,
      userId: null,
      authorName: rev.authorName,
      rating: rev.rating,
      brewMethod: rev.brewMethod,
      body: rev.body,
      createdAt,
    });
  }

  // 4. Seed 1 realistic completed order (BC-2026-1001) visible immediately on /orders
  const [existingDemoOrder] = await db
    .select()
    .from(orders)
    .where(eq(orders.orderNumber, "BC-2026-1001"))
    .limit(1);

  if (!existingDemoOrder) {
    const bungoma = productBySlug.get("bear-kenya-bungoma");
    const paraiso = productBySlug.get("tucan-mexico-paraiso_mexicano");
    const bensa = productBySlug.get("geckos-ethiopia-bensa_shantawene");

    if (bungoma && paraiso && bensa) {
      // 1x Bungoma 2lbs Subscription ($22 -> $19.80, 10% off = $2.20 discount)
      // 1x Paraiso Mexicano 10oz One-Time ($18.00)
      // 1x Bensa Shantawene 10oz One-Time ($15.00)
      // Raw subtotal = $55.00, Discount = $2.20, Shipping = $0.00 (over $45), Total = $52.80
      const createdAt = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000);
      const [insertedOrder] = await db
        .insert(orders)
        .values({
          orderNumber: "BC-2026-1001",
          userId: demoUser?.id ?? null,
          sessionId: DEMO_GUEST_SESSION_ID,
          customerName: "Hannah Morales",
          customerEmail: DEMO_GUEST_EMAIL,
          shippingAddress: "742 Roastery Row, Apt 4B, Portland, OR 97205",
          subtotalCents: 5500,
          discountCents: 220,
          shippingCents: 0,
          totalCents: 5280,
          status: "shipped",
          createdAt,
        })
        .returning();

      await db.insert(orderItems).values([
        {
          orderId: insertedOrder.id,
          productId: bungoma.id,
          productName: bungoma.name,
          productSlug: bungoma.slug,
          productImage: bungoma.imagePath,
          roaster: bungoma.roaster,
          size: "2lbs",
          grind: "Pour Over",
          purchaseType: "subscription",
          cadenceWeeks: 2,
          quantity: 1,
          unitPriceCents: 1980,
        },
        {
          orderId: insertedOrder.id,
          productId: paraiso.id,
          productName: paraiso.name,
          productSlug: paraiso.slug,
          productImage: paraiso.imagePath,
          roaster: paraiso.roaster,
          size: "10oz",
          grind: "Whole Bean",
          purchaseType: "one_time",
          cadenceWeeks: null,
          quantity: 1,
          unitPriceCents: 1800,
        },
        {
          orderId: insertedOrder.id,
          productId: bensa.id,
          productName: bensa.name,
          productSlug: bensa.slug,
          productImage: bensa.imagePath,
          roaster: bensa.roaster,
          size: "10oz",
          grind: "Whole Bean",
          purchaseType: "one_time",
          cadenceWeeks: null,
          quantity: 1,
          unitPriceCents: 1500,
        },
      ]);
    }
  }

  // Print verified counts
  const [userCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(users);
  const [productCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(products);
  const [reviewCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(reviews);
  const [orderCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(orders);
  const [orderItemCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(orderItems);

  console.log("Seed complete:", {
    users: userCount.count,
    products: productCount.count,
    reviews: reviewCount.count,
    orders: orderCount.count,
    orderItems: orderItemCount.count,
  });
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
