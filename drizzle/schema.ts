import {
  boolean,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

/**
 * Users table supporting both Customer ("user") and Super Admin ("admin") accounts.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 32 }),
  passwordHash: varchar("passwordHash", { length: 256 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  address: text("address"),
  cityLga: varchar("cityLga", { length: 120 }),
  state: varchar("state", { length: 120 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

/**
 * Poultry products table.
 */
export const products = mysqlTable("products", {
  id: varchar("id", { length: 128 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  category: varchar("category", { length: 64 }).notNull(),
  categoryLabel: varchar("categoryLabel", { length: 128 }).notNull(),
  price: int("price").notNull(),
  originalPrice: int("originalPrice"),
  priceNote: varchar("priceNote", { length: 128 }).notNull(),
  weight: varchar("weight", { length: 128 }).notNull(),
  image: text("image").notNull(),
  gallery: json("gallery").$type<string[]>().notNull(),
  badge: varchar("badge", { length: 64 }),
  tone: varchar("tone", { length: 32 }).default("sage").notNull(),
  description: text("description").notNull(),
  longDescription: text("longDescription").notNull(),
  inStock: boolean("inStock").default(true).notNull(),
  stockCount: int("stockCount").default(50).notNull(),
  rating: int("rating").default(5).notNull(),
  reviewCount: int("reviewCount").default(20).notNull(),
  cutOptions: json("cutOptions"),
  specifications: json("specifications"),
  highlights: json("highlights").$type<string[]>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/**
 * Promotional banners table.
 */
export const banners = mysqlTable("banners", {
  id: varchar("id", { length: 128 }).primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  subtitle: text("subtitle").notNull(),
  badge: varchar("badge", { length: 64 }).notNull(),
  ctaText: varchar("ctaText", { length: 64 }).notNull(),
  ctaLink: varchar("ctaLink", { length: 255 }).notNull(),
  image: text("image").notNull(),
  placement: mysqlEnum("placement", ["home", "shop", "both"]).default("both").notNull(),
  theme: mysqlEnum("theme", ["forest", "sage", "sand", "cream"]).default("forest").notNull(),
  promoCode: varchar("promoCode", { length: 64 }),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/**
 * Customer orders table.
 */
export const orders = mysqlTable("orders", {
  orderId: varchar("orderId", { length: 64 }).primaryKey(),
  userId: int("userId"),
  customer: json("customer").notNull(),
  items: json("items").notNull(),
  cartCount: int("cartCount").notNull(),
  subtotal: int("subtotal").notNull(),
  deliveryFee: int("deliveryFee").notNull(),
  discountAmount: int("discountAmount").default(0).notNull(),
  total: int("total").notNull(),
  deliveryZone: json("deliveryZone").notNull(),
  paymentMethod: varchar("paymentMethod", { length: 128 }).notNull(),
  paymentStatus: varchar("paymentStatus", { length: 64 }).default("Verification Pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/**
 * Customer inquiries table.
 */
export const inquiries = mysqlTable("inquiries", {
  id: varchar("id", { length: 64 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 64 }).notNull(),
  email: varchar("email", { length: 320 }),
  inquiryType: varchar("inquiryType", { length: 64 }).notNull(),
  message: text("message").notNull(),
  status: mysqlEnum("status", ["New", "Replied", "Resolved"]).default("New").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
