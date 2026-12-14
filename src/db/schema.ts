import {
  pgTable,
  serial,
  text,
  boolean,
  integer,
  timestamp,
  jsonb,
  index,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  isDemo: boolean("is_demo").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  roaster: text("roaster").notNull(),
  origin: text("origin").notNull(),
  region: text("region").notNull(),
  process: text("process").notNull(),
  elevation: text("elevation").notNull(),
  decaf: boolean("decaf").notNull().default(false),
  roastScale: integer("roast_scale").notNull(), // 1 (Traditional) .. 5 (Modern)
  tastingNotes: jsonb("tasting_notes").$type<string[]>().notNull(),
  description: text("description").notNull(),
  accentColor: text("accent_color").notNull(),
  imagePath: text("image_path").notNull(),
  price10ozCents: integer("price_10oz_cents").notNull(),
  price2lbCents: integer("price_2lb_cents").notNull(),
  price5lbCents: integer("price_5lb_cents").notNull(),
  recommendedBrew: text("recommended_brew").notNull(), // chemex | aeropress | pourover
  inStock: boolean("in_stock").notNull().default(true),
});

export const cartItems = pgTable(
  "cart_items",
  {
    id: serial("id").primaryKey(),
    sessionId: text("session_id").notNull(),
    userId: integer("user_id").references(() => users.id, {
      onDelete: "cascade",
    }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    size: text("size").notNull(), // 10oz | 2lbs | 5lbs
    grind: text("grind").notNull(), // Whole Bean | Pour Over | Espresso | AeroPress | French Press
    purchaseType: text("purchase_type").notNull().default("one_time"), // one_time | subscription
    cadenceWeeks: integer("cadence_weeks"), // 2 | 4 | null
    quantity: integer("quantity").notNull().default(1),
    unitPriceCents: integer("unit_price_cents").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("cart_items_session_idx").on(table.sessionId),
    index("cart_items_user_idx").on(table.userId),
  ]
);

export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    orderNumber: text("order_number").notNull().unique(),
    userId: integer("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    sessionId: text("session_id").notNull(),
    customerName: text("customer_name").notNull(),
    customerEmail: text("customer_email").notNull(),
    shippingAddress: text("shipping_address").notNull(),
    subtotalCents: integer("subtotal_cents").notNull(),
    discountCents: integer("discount_cents").notNull().default(0),
    shippingCents: integer("shipping_cents").notNull().default(0),
    totalCents: integer("total_cents").notNull(),
    status: text("status").notNull().default("roasted"), // roasted | packed | shipped
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("orders_session_idx").on(table.sessionId),
    index("orders_user_idx").on(table.userId),
  ]
);

export const orderItems = pgTable(
  "order_items",
  {
    id: serial("id").primaryKey(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "restrict" }),
    productName: text("product_name").notNull(),
    productSlug: text("product_slug").notNull(),
    productImage: text("product_image").notNull(),
    roaster: text("roaster").notNull(),
    size: text("size").notNull(),
    grind: text("grind").notNull(),
    purchaseType: text("purchase_type").notNull(),
    cadenceWeeks: integer("cadence_weeks"),
    quantity: integer("quantity").notNull(),
    unitPriceCents: integer("unit_price_cents").notNull(),
  },
  (table) => [index("order_items_order_idx").on(table.orderId)]
);

export const reviews = pgTable(
  "reviews",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    userId: integer("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    authorName: text("author_name").notNull(),
    rating: integer("rating").notNull(),
    brewMethod: text("brew_method").notNull(),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("reviews_product_idx").on(table.productId)]
);

export type UserRow = typeof users.$inferSelect;
export type ProductRow = typeof products.$inferSelect;
export type CartItemRow = typeof cartItems.$inferSelect;
export type OrderRow = typeof orders.$inferSelect;
export type OrderItemRow = typeof orderItems.$inferSelect;
export type ReviewRow = typeof reviews.$inferSelect;
