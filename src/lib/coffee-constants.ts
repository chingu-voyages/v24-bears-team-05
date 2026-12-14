export const BAG_SIZES = ["10oz", "2lbs", "5lbs"] as const;
export type BagSize = (typeof BAG_SIZES)[number];

export const GRIND_OPTIONS = [
  "Whole Bean",
  "Pour Over",
  "Espresso",
  "AeroPress",
  "French Press",
] as const;
export type GrindOption = (typeof GRIND_OPTIONS)[number];

export const PURCHASE_TYPES = ["one_time", "subscription"] as const;
export type PurchaseType = (typeof PURCHASE_TYPES)[number];

export const ROASTERS = ["Bear Coffee", "Geckos", "Tucans"] as const;
export type RoasterName = (typeof ROASTERS)[number];

export const BREW_SLUGS = ["chemex", "aeropress", "pourover"] as const;
export type BrewSlug = (typeof BREW_SLUGS)[number];

export const FREE_SHIPPING_THRESHOLD_CENTS = 4500;
export const STANDARD_SHIPPING_CENTS = 600;
export const SUBSCRIPTION_DISCOUNT_RATE = 0.1;

export const DEMO_GUEST_SESSION_ID = "demo-guest-roaster";
export const DEMO_GUEST_EMAIL = "hannah@bearcoffee.roast";
export const DEMO_GUEST_NAME = "Hannah M. (Guest)";

export function formatMoney(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function getBasePriceForSize(
  product: {
    price10ozCents: number;
    price2lbCents: number;
    price5lbCents: number;
  },
  size: BagSize
): number {
  switch (size) {
    case "10oz":
      return product.price10ozCents;
    case "2lbs":
      return product.price2lbCents;
    case "5lbs":
      return product.price5lbCents;
  }
}

export function getUnitPriceCents(
  product: {
    price10ozCents: number;
    price2lbCents: number;
    price5lbCents: number;
  },
  size: BagSize,
  purchaseType: PurchaseType
): number {
  const base = getBasePriceForSize(product, size);
  if (purchaseType === "subscription") {
    return Math.round(base * (1 - SUBSCRIPTION_DISCOUNT_RATE));
  }
  return base;
}

export function getRoastLabel(scale: number): string {
  if (scale <= 2) return "Traditional";
  if (scale === 3) return "Balanced";
  return "Modern";
}

export interface ProductWithStats {
  id: number;
  slug: string;
  name: string;
  roaster: string;
  origin: string;
  region: string;
  process: string;
  elevation: string;
  decaf: boolean;
  roastScale: number;
  tastingNotes: string[];
  description: string;
  accentColor: string;
  imagePath: string;
  price10ozCents: number;
  price2lbCents: number;
  price5lbCents: number;
  recommendedBrew: string;
  inStock: boolean;
  avgRating: number;
  reviewCount: number;
}

export interface BrewStepSpec {
  id: number;
  title: string;
  image: string;
  durationSeconds: number;
  waterFraction: number; // fraction of total water poured during this step (0 if non-pour)
  instruction: string;
  tip: string;
}

export interface BrewGuideSpec {
  slug: BrewSlug;
  name: string;
  shortName: string;
  tagline: string;
  qualities: string[];
  description: string;
  heroImage: string;
  defaultServings: number;
  minServings: number;
  maxServings: number;
  gramsCoffeePerServing: number;
  waterRatio: number; // e.g. 15 -> 1:15 (40g -> 600g for 2 cups)
  waterTempF: number;
  grindSetting: string;
  totalTimeLabel: string;
  equipment: string[];
  recommendedSlugs: string[];
  steps: BrewStepSpec[];
}

export const BREW_GUIDES: Record<BrewSlug, BrewGuideSpec> = {
  chemex: {
    slug: "chemex",
    name: "Chemex Pour-Over Guide",
    shortName: "Chemex",
    tagline: "Crisp, tea-like clarity engineered for bright single origins.",
    qualities: ["Clean Body", "Ideal for Two+", "Highlights Bright Notes"],
    description:
      "A design icon in MoMA's permanent collection, the Chemex pairs borosilicate glass with thick bonded paper filters that trap heavy oils and micro-fines. The result is an extraordinarily transparent cup where washed East African citrus and floral aromatics shine effortlessly. Scale servings cleanly below — every recipe holds a balanced 1:15 coffee-to-water ratio.",
    heroImage: "/images/brew-guides/chemex/chemex5.jpg",
    defaultServings: 2,
    minServings: 1,
    maxServings: 6,
    gramsCoffeePerServing: 20, // 2 cups = 40g -> 600g water; 3 cups = 60g -> 900g water!
    waterRatio: 15,
    waterTempF: 202,
    grindSetting: "Medium-Coarse (Baratza Encore #22)",
    totalTimeLabel: "4:00 – 4:45",
    equipment: [
      "6-Cup Chemex Carafe",
      "Chemex Bonded Square Filter",
      "Gooseneck Kettle",
      "Gram Scale & Timer",
    ],
    recommendedSlugs: [
      "bear-kenya-bungoma",
      "geckos-ethiopia-bensa_shantawene",
      "geckos-rwanda-nyaruguru",
    ],
    steps: [
      {
        id: 1,
        title: "Rinse & Pre-Heat Filter",
        image: "/images/brew-guides/chemex/chemex1.jpg",
        durationSeconds: 30,
        waterFraction: 0,
        instruction:
          "Unfold the square filter with the three-layer fold facing the pouring spout. Thoroughly wet the filter with hot water (202°F) to eliminate paper taste and pre-heat the carafe, then discard the rinse water without removing the filter.",
        tip: "Keep the three-fold edge firmly against the spout so steam escapes cleanly during drawdown.",
      },
      {
        id: 2,
        title: "Dose & Level the Bed",
        image: "/images/brew-guides/chemex/chemex2.jpg",
        durationSeconds: 20,
        waterFraction: 0,
        instruction:
          "Weigh your beans and grind to a medium-coarse texture (resembling coarse sea salt). Pour the freshly ground coffee into the rinsed filter and give the Chemex a gentle horizontal shake to create a flat, even coffee bed.",
        tip: "Zero your gram scale after adding the grounds so every pour target reads directly.",
      },
      {
        id: 3,
        title: "Bloom the Coffee",
        image: "/images/brew-guides/chemex/chemex3.jpg",
        durationSeconds: 45,
        waterFraction: 0.2,
        instruction:
          "Start your timer and pour steadily in concentric circles from the center outward until every ground is saturated. Allow the bed to bloom and degas for 45 seconds — watch for golden bubbles rising across the crust.",
        tip: "A thorough 20% bloom releases trapped CO2 so subsequent pours extract sweetness evenly.",
      },
      {
        id: 4,
        title: "Pulse-Pour Remaining Water",
        image: "/images/brew-guides/chemex/chemex4.jpg",
        durationSeconds: 120,
        waterFraction: 0.8,
        instruction:
          "Divide the remaining water into two calm, steady concentric pours, keeping the slurry level half an inch below the rim. Wait 35–40 seconds between pulses so the bed drops halfway before beginning your final pour.",
        tip: "Avoid pouring directly onto the glass walls — keep the stream circling over the grounds.",
      },
      {
        id: 5,
        title: "Drawdown, Swirl & Serve",
        image: "/images/brew-guides/chemex/chemex5.jpg",
        durationSeconds: 60,
        waterFraction: 0,
        instruction:
          "Let the final pour finish dripping into the carafe until the coffee bed looks flat and glistening. Lift and compost the filter, swirl the Chemex to aerate the layers, and pour immediately into warmed mugs.",
        tip: "If drawdown runs past 5 minutes, coarsen your grind by two clicks on your next brew.",
      },
    ],
  },
  aeropress: {
    slug: "aeropress",
    name: "AeroPress Precision Guide",
    shortName: "AeroPress",
    tagline: "Syrupy body, zero grit, and travel-ready speed in under 2 minutes.",
    qualities: ["Rich Full Body", "Travel Ready", "Shines on Every Roast"],
    description:
      "Combining full immersion with gentle air-pressure filtration, the AeroPress produces a remarkably sweet, velvety cup with almost no bitterness. Because extraction happens evenly in suspension before pressing through a micro-paper filter, it flatters everything from syrupy Chiapas honey lots to juicy Ethiopian naturals.",
    heroImage: "/images/brew-guides/aeropress/aeropress5.jpg",
    defaultServings: 1,
    minServings: 1,
    maxServings: 3,
    gramsCoffeePerServing: 17,
    waterRatio: 15, // 17g -> 255g water
    waterTempF: 198,
    grindSetting: "Medium-Fine (Baratza Encore #15)",
    totalTimeLabel: "1:50 – 2:20",
    equipment: [
      "AeroPress Chamber & Plunger",
      "Paper Micro-Filter",
      "Stirring Paddle",
      "Sturdy Mug & Scale",
    ],
    recommendedSlugs: [
      "bear-mexico-chiapas",
      "tucan-east_timor-tropical_weather",
      "geckos-honduras-decaf_honduras",
    ],
    steps: [
      {
        id: 1,
        title: "Prep Cap & Rinse Filter",
        image: "/images/brew-guides/aeropress/aeropress1.jpg",
        durationSeconds: 20,
        waterFraction: 0,
        instruction:
          "Place a fresh paper micro-filter inside the perforated cap and rinse briefly with hot water to adhere it tightly and clear paper flavor. Twist the cap securely onto the chamber and set it directly atop a sturdy mug.",
        tip: "Use a thick ceramic mug or carafe capable of handling steady downward press pressure.",
      },
      {
        id: 2,
        title: "Add Finely Ground Coffee",
        image: "/images/brew-guides/aeropress/aeropress2.jpg",
        durationSeconds: 15,
        waterFraction: 0,
        instruction:
          "Weigh your coffee and grind medium-fine — slightly coarser than espresso, finer than drip. Pour the grounds into the chamber via the funnel and tap gently to level the bed.",
        tip: "Keep the plunger out during dosing; insert it just enough to seal after pouring.",
      },
      {
        id: 3,
        title: "Bloom & Full Pour",
        image: "/images/brew-guides/aeropress/aeropress3.jpg",
        durationSeconds: 65,
        waterFraction: 1,
        instruction:
          "Start the timer, saturate all grounds with your initial bloom pour (about 20% of total water), stir gently for 5 seconds, then pour the remaining water steadily to your target weight. Insert the plunger 1 cm into the top to create a vacuum seal and steep.",
        tip: "Inserting the plunger slightly stops premature dripping while the coffee steeps cleanly.",
      },
      {
        id: 4,
        title: "Slow, Controlled Plunge",
        image: "/images/brew-guides/aeropress/aeropress4.jpg",
        durationSeconds: 30,
        waterFraction: 0,
        instruction:
          "At the 1:15 mark, press straight down with calm, steady bodyweight over 25–30 seconds. Stop the moment you hear the gentle hiss of air — pushing past the hiss forces harsh oils into the cup.",
        tip: "If resistance feels extremely hard, coarsen your grind slightly on the next cup.",
      },
      {
        id: 5,
        title: "Pop Puck & Enjoy",
        image: "/images/brew-guides/aeropress/aeropress5.jpg",
        durationSeconds: 15,
        waterFraction: 0,
        instruction:
          "Unscrew the cap over your compost bin and press the plunger forward to eject the neat puck of spent grounds. Rinse the rubber seal under warm water and enjoy your bright, full-bodied brew.",
        tip: "Always store the plunger pushed completely through or separated to extend silicone seal life.",
      },
    ],
  },
  pourover: {
    slug: "pourover",
    name: "Kalita Wave Pour-Over Guide",
    shortName: "Pour Over",
    tagline: "Flat-bottom precision for balanced, sweet single-cup rituals.",
    qualities: ["Single Cup Focus", "Silky Sweetness", "Total Extraction Control"],
    description:
      "Nuanced, tactile, and deeply meditative, the flat-bottom Kalita Wave 185 delivers uniform extraction across the entire coffee bed. Three small drain holes restrict flow rate naturally, yielding a remarkably balanced, aromatic cup that captures delicate stone-fruit and chocolate notes alike.",
    heroImage: "/images/brew-guides/pourover/pourover5.jpg",
    defaultServings: 1,
    minServings: 1,
    maxServings: 4,
    gramsCoffeePerServing: 20,
    waterRatio: 16, // 20g -> 320g water
    waterTempF: 203,
    grindSetting: "Medium-Fine (Baratza Encore #16)",
    totalTimeLabel: "2:45 – 3:20",
    equipment: [
      "Kalita Wave 185 Dripper",
      "Kalita 185 Wave Paper Filter",
      "Gooseneck Pouring Kettle",
      "Digital Scale & Timer",
    ],
    recommendedSlugs: [
      "tucan-ethiopia-ethiopia_raro",
      "tucan-mexico-paraiso_mexicano",
      "bear-peru-la_tierra",
    ],
    steps: [
      {
        id: 1,
        title: "Pre-Wet Wave Filter",
        image: "/images/brew-guides/pourover/pourover1.jpg",
        durationSeconds: 25,
        waterFraction: 0,
        instruction:
          "Seat a Kalita Wave 185 filter inside the dripper and pour hot water (203°F) gently into the center — avoiding the fluted edges so the wave ridges keep their shape. Discard the warm pre-heat water from your mug.",
        tip: "Preserving the fluted wave walls maintains even airflow between the filter and dripper.",
      },
      {
        id: 2,
        title: "Weigh & Grind Fresh",
        image: "/images/brew-guides/pourover/pourover2.jpg",
        durationSeconds: 20,
        waterFraction: 0,
        instruction:
          "Measure your whole beans and grind to a medium-fine consistency resembling fine sand. Transfer to the dripper and tap lightly to settle an even, level bed.",
        tip: "Grinding within 2 minutes of brewing locks in volatile floral and fruit aromatics.",
      },
      {
        id: 3,
        title: "Circular Bloom",
        image: "/images/brew-guides/pourover/pourover3.jpg",
        durationSeconds: 40,
        waterFraction: 0.19,
        instruction:
          "Tare the scale, start the timer, and pour your bloom weight (roughly 3× coffee weight) in tight spirals from the center outward. Wait 35–40 seconds while the fresh grounds swell and release trapped gases.",
        tip: "Look for an even dome — very fresh roasts (3–10 days off roast) bloom most dramatically.",
      },
      {
        id: 4,
        title: "Steady Pulse Pours",
        image: "/images/brew-guides/pourover/pourover4.jpg",
        durationSeconds: 95,
        waterFraction: 0.81,
        instruction:
          "Add the remaining water across two measured concentric pulses, keeping the kettle spout close to the slurry for a calm, unbroken stream. Pause 30 seconds between pours so the water drains halfway down.",
        tip: "Finish your final pour with a slow perimeter pass to bring any stray grounds back into the bed.",
      },
      {
        id: 5,
        title: "Finish Drawdown & Sip",
        image: "/images/brew-guides/pourover/pourover5.jpg",
        durationSeconds: 35,
        waterFraction: 0,
        instruction:
          "Allow the final drips to clear around the 3:00 mark, lift the dripper off your mug, and let the cup cool for two minutes — stone-fruit, citrus, and chocolate sweetness open up dramatically as temperature drops.",
        tip: "Taste at hot, warm, and cool stages to discover how each origin evolves in the cup.",
      },
    ],
  },
};

export interface FaqEntry {
  id: string;
  category: "coffee" | "ordering";
  question: string;
  answer: string;
}

export const FAQ_ENTRIES: FaqEntry[] = [
  {
    id: "roast-schedule",
    category: "coffee",
    question: "When do you roast and ship orders?",
    answer:
      "Every bag for our tasting bars and online roastery orders is roasted to order in small batches Monday through Friday. Orders ship within 24 hours of leaving the roaster drum so beans arrive right at peak degassing.",
  },
  {
    id: "traditional-modern",
    category: "coffee",
    question: "What is the Traditional to Modern Scale on every bag?",
    answer:
      "Our 1–5 Traditional to Modern Scale maps the flavor architecture you can expect in the cup. Traditional roasts (1–2) lean into comforting dark chocolate, toasted nuts, cane sugar, and molasses. Modern roasts (4–5) are roasted lighter to celebrate vibrant citrus, peach tea, hibiscus, and tropical berry acidity. Balanced roasts (3) bridge both worlds.",
  },
  {
    id: "fair-trade",
    category: "coffee",
    question: "Are Bear Coffee, Geckos, and Tucans Fair Trade?",
    answer:
      "We go significantly beyond baseline Fair Trade minimums. Through transparent direct-trade relationships with producer cooperatives in Kenya, Ethiopia, Rwanda, Mexico, Peru, Honduras, and East Timor, our partner roasters consistently pay 3–4× Fair Trade farmgate benchmarks so growers can reinvest in land, processing mills, and livable wages.",
  },
  {
    id: "storage",
    category: "coffee",
    question: "What is the best way to store my beans?",
    answer:
      "Keep whole beans in a cool, dark pantry away from sunlight and steam — never the freezer. Press air out of the one-way degassing valve bag and fold it tightly after each scoop, or transfer 2lb and 5lb bags into an opaque airtight canister. Whole beans taste peak within 30 days of opening.",
  },
  {
    id: "how-to-brew",
    category: "coffee",
    question: "How should I brew my specific single origin?",
    answer:
      "Every coffee profile links directly to its ideal brew guide — Chemex for crisp bright florals, Kalita Pour-Over for delicate balance, or AeroPress for full-bodied travel brews — complete with a live coffee-to-water ratio calculator and step countdown timer.",
  },
  {
    id: "shipping-threshold",
    category: "ordering",
    question: "How does shipping and Subscribe & Save work?",
    answer:
      "Orders over $45 ship free nationwide (flat $6 roastery courier under $45). Toggle Subscribe & Save on any bag size to save 10% automatically with flexible 2-week or 4-week delivery cadence — pause, skip, or reorder anytime from your Orders dashboard.",
  },
  {
    id: "order-confirmation",
    category: "ordering",
    question: "Where can I check my order status and history?",
    answer:
      "Every order you place — whether using our zero-friction Guest Roaster Pass or your registered Roaster Account — is saved immediately in your Orders page with live Roast → Pack → Ship status and 1-click Reorder.",
  },
  {
    id: "grind-selection",
    category: "ordering",
    question: "Should I order Whole Bean or pre-ground?",
    answer:
      "Whole bean preserves volatile aromatics longest, especially if you own a burr grinder at home. Don't have a grinder handy? Select Pour Over, Espresso, AeroPress, or French Press on any bag and we'll grind to spec moments before sealing the valve bag.",
  },
  {
    id: "damaged-package",
    category: "ordering",
    question: "What if my package arrives damaged or delayed?",
    answer:
      "We stand behind every roast. Reach out to hello@bearcoffee.roast with your order number (e.g. BC-2026-1001) and we'll roast and ship a complimentary replacement bag right away.",
  },
];

export interface QuizAnswers {
  flavor: "fruity" | "balanced" | "chocolate";
  brew: "pourover" | "chemex" | "aeropress" | "espresso";
  caffeine: "regular" | "decaf";
}

export function scoreQuizMatches(
  products: ProductWithStats[],
  answers: QuizAnswers
): Array<{ product: ProductWithStats; matchPercent: number; reason: string }> {
  const scored = products.map((product) => {
    let score = 50;
    const reasons: string[] = [];

    // Caffeine preference is decisive
    if (answers.caffeine === "decaf") {
      if (product.decaf) {
        score += 36;
        reasons.push("Naturally water-processed decaf");
      } else {
        score -= 40;
      }
    } else {
      if (!product.decaf) {
        score += 18;
      } else {
        score -= 32;
      }
    }

    // Flavor profile aligns with Traditional <-> Modern roastScale
    if (answers.flavor === "fruity") {
      if (product.roastScale >= 5) {
        score += 24;
        reasons.push("Vibrant Modern fruit & floral aromatics");
      } else if (product.roastScale === 4) {
        score += 17;
        reasons.push("Bright citrus-forward clarity");
      } else if (product.roastScale === 3) {
        score += 8;
      }
    } else if (answers.flavor === "balanced") {
      if (product.roastScale === 3) {
        score += 24;
        reasons.push("Harmonious sweet fruit & cocoa balance");
      } else if (product.roastScale === 2 || product.roastScale === 4) {
        score += 16;
        reasons.push("Smooth everyday complexity");
      }
    } else {
      // chocolate / cozy
      if (product.roastScale <= 2) {
        score += 24;
        reasons.push("Rich Traditional cocoa & caramelized sugar");
      } else if (product.roastScale === 3) {
        score += 12;
      }
    }

    // Brew method compatibility
    if (
      (answers.brew === "pourover" && product.recommendedBrew === "pourover") ||
      (answers.brew === "chemex" && product.recommendedBrew === "chemex") ||
      (answers.brew === "aeropress" && product.recommendedBrew === "aeropress")
    ) {
      score += 12;
      reasons.push(`Dialed specifically for ${answers.brew === "pourover" ? "Pour Over" : answers.brew === "chemex" ? "Chemex" : "AeroPress"}`);
    } else if (
      answers.brew === "pourover" &&
      product.recommendedBrew === "chemex"
    ) {
      score += 9;
      reasons.push("Sparkles in paper-filtered pour-over");
    } else if (
      answers.brew === "espresso" &&
      (product.roastScale <= 3 || product.recommendedBrew === "aeropress")
    ) {
      score += 11;
      reasons.push("Pulls syrupy, sweet espresso shots");
    }

    const clamped = Math.max(62, Math.min(99, score));
    return {
      product,
      matchPercent: clamped,
      reason:
        reasons[0] ||
        `Small-batch ${product.origin} roast from ${product.roaster}`,
    };
  });

  return scored.sort((a, b) => b.matchPercent - a.matchPercent).slice(0, 3);
}
