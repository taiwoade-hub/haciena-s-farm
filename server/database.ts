import crypto from "crypto";
import type { Express, Request, Response } from "express";
import fs from "fs";
import path from "path";
import {
  createDefaultStore,
  type CustomerInquiry,
  type PlatformOrder,
  type StoreData,
} from "../shared/defaultStore";

export type DbUserRecord = {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: "user" | "admin";
  address: string;
  cityLga: string;
  state: string;
  createdAt: string;
  lastSignedIn: string;
};

export type PublicUser = Omit<DbUserRecord, "passwordHash">;

type SessionEntry = {
  userId: string;
  expiresAt: number;
};

type DatabaseFileSchema = {
  users: DbUserRecord[];
  sessions: Record<string, SessionEntry | string>; // sha256(token) -> SessionEntry
  store: StoreData;
  updatedAt: string;
};

const DB_DIR = path.resolve(process.cwd(), "server", "data");
const DB_FILE = path.join(DB_DIR, "hadienas-db.json");

const USER_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days (customers stay signed in until logout)
const ADMIN_SESSION_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours (and cleared on page refresh)
const MAX_ADMINS = 2;
const ADMIN_ACCESS_KEY = (process.env.ADMIN_ACCESS_KEY || "HF-OBADORE-9472").trim();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isSafeImageSrc(src: unknown): boolean {
  if (typeof src !== "string") return false;
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/images/")) return true;
  if (trimmed.startsWith("https://")) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed.length <= 4_500_000;
  }
  return false;
}

function isSafeLinkHref(href: unknown): boolean {
  if (typeof href !== "string") return false;
  const trimmed = href.trim();
  if (!trimmed) return false;
  return trimmed.startsWith("/") || trimmed.startsWith("https://");
}

function sanitizeSiteSettings(incoming: any, current: StoreData["siteSettings"]): StoreData["siteSettings"] {
  if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)) {
    return current;
  }
  const threshold = Number(incoming.freeShippingThreshold);
  return {
    bankName:
      incoming.bankName !== undefined
        ? String(incoming.bankName).trim().slice(0, 100)
        : current.bankName,
    accountNumber:
      incoming.accountNumber !== undefined
        ? String(incoming.accountNumber).trim().slice(0, 40)
        : current.accountNumber,
    accountName:
      incoming.accountName !== undefined
        ? String(incoming.accountName).trim().slice(0, 120)
        : current.accountName,
    sortCode:
      incoming.sortCode !== undefined
        ? String(incoming.sortCode).trim().slice(0, 40)
        : current.sortCode,
    branch:
      incoming.branch !== undefined
        ? String(incoming.branch).trim().slice(0, 120)
        : current.branch,
    whatsappNumber:
      incoming.whatsappNumber !== undefined
        ? String(incoming.whatsappNumber).trim().slice(0, 30)
        : current.whatsappNumber,
    whatsappDisplay:
      incoming.whatsappDisplay !== undefined
        ? String(incoming.whatsappDisplay).trim().slice(0, 40)
        : current.whatsappDisplay,
    supportEmail:
      incoming.supportEmail !== undefined
        ? String(incoming.supportEmail).trim().slice(0, 120)
        : current.supportEmail,
    farmLocation:
      incoming.farmLocation !== undefined
        ? String(incoming.farmLocation).trim().slice(0, 200)
        : current.farmLocation,
    dispatchHours:
      incoming.dispatchHours !== undefined
        ? String(incoming.dispatchHours).trim().slice(0, 120)
        : current.dispatchHours,
    freeShippingThreshold:
      Number.isFinite(threshold) && threshold >= 0 && threshold <= 10000000
        ? Math.round(threshold)
        : current.freeShippingThreshold,
  };
}

function verifyAdminAccessKey(provided: string): boolean {
  const cleanProvided = String(provided || "").trim();
  const a = Buffer.from(cleanProvided, "utf8");
  const b = Buffer.from(ADMIN_ACCESS_KEY, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (storedHash.startsWith("scrypt:")) {
    const [, salt, expectedHex] = storedHash.split(":");
    if (!salt || !expectedHex) return false;
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }
  // Legacy fallback
  const legacy = crypto.createHash("sha256").update(`haciendas_farm_salt_${password}`).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(legacy), Buffer.from(storedHash));
}

function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function sanitizeUser(user: DbUserRecord): PublicUser {
  const { passwordHash: _pw, ...rest } = user;
  return rest;
}

function normalizePhone(phone: string): string {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.startsWith("234") && digits.length >= 13) return `0${digits.slice(3)}`;
  return digits;
}

// Simple sliding-window in-memory rate limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

function clientIp(req: Request): string {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.trim()) {
    return fwd.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

const SEED_USERS: DbUserRecord[] = [
  {
    id: "USR-ADMIN-01",
    name: "Hacienda's Farm Admin",
    email: "animalhaciendafarm@gmail.com",
    phone: "09162423414",
    passwordHash: hashPassword("Hacienda@2026"),
    role: "admin",
    address: "18, Oyetunde Adeboyege St., Obadore",
    cityLga: "Obadore / Alimosho",
    state: "Lagos State",
    createdAt: "2026-01-10T08:00:00.000Z",
    lastSignedIn: new Date().toISOString(),
  },
  {
    id: "USR-CUST-01",
    name: "Olumide Kazeem",
    email: "customer@haciendasfarm.ng",
    phone: "0803 481 9920",
    passwordHash: hashPassword("user123"),
    role: "user",
    address: "14 Admiralty Way, Lekki Phase 1",
    cityLga: "Eti-Osa",
    state: "Lagos State",
    createdAt: "2026-06-15T10:20:00.000Z",
    lastSignedIn: new Date().toISOString(),
  },
  {
    id: "USR-CUST-02",
    name: "Chef Amaka Nwosu",
    email: "amaka@amakaskitchen.ng",
    phone: "0814 220 7183",
    passwordHash: hashPassword("user123"),
    role: "user",
    address: "Plot 8B Saka Tinubu Street, Victoria Island",
    cityLga: "Victoria Island",
    state: "Lagos State",
    createdAt: "2026-08-22T14:15:00.000Z",
    lastSignedIn: new Date().toISOString(),
  },
];

function pruneExpiredSessions(sessions: Record<string, SessionEntry | string>): Record<string, SessionEntry> {
  const now = Date.now();
  const clean: Record<string, SessionEntry> = {};
  for (const [key, val] of Object.entries(sessions || {})) {
    if (typeof val === "string") {
      clean[key] = { userId: val, expiresAt: now + USER_SESSION_TTL_MS };
    } else if (val && typeof val === "object" && val.expiresAt > now) {
      clean[key] = val;
    }
  }
  return clean;
}

function readDb(): DatabaseFileSchema {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf-8");
      const parsed = JSON.parse(raw) as Partial<DatabaseFileSchema>;
      if (Array.isArray(parsed.users) && parsed.users.length > 0) {
        const hasValidStore =
          parsed.store &&
          Array.isArray(parsed.store.products) &&
          parsed.store.products.length > 0;
        const db: DatabaseFileSchema = {
          users: parsed.users,
          sessions: pruneExpiredSessions(parsed.sessions || {}),
          store: hasValidStore ? parsed.store! : createDefaultStore(),
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        };
        if (!hasValidStore) {
          writeDb(db);
        }
        return db;
      }
    }
  } catch (err) {
    console.warn("[Hacienda's Farm DB] Initializing fresh database file:", err);
  }

  const initial: DatabaseFileSchema = {
    users: SEED_USERS,
    sessions: {},
    store: createDefaultStore(),
    updatedAt: new Date().toISOString(),
  };
  writeDb(initial);
  return initial;
}

function writeDb(data: DatabaseFileSchema): void {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    data.sessions = pruneExpiredSessions(data.sessions);
    data.updatedAt = new Date().toISOString();
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("[Hacienda's Farm DB] Failed to write database file:", err);
  }
}

function createSessionToken(db: DatabaseFileSchema, user: DbUserRecord): string {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken);
  const ttl = user.role === "admin" ? ADMIN_SESSION_TTL_MS : USER_SESSION_TTL_MS;
  db.sessions[tokenHash] = {
    userId: user.id,
    expiresAt: Date.now() + ttl,
  };
  return rawToken;
}

function getBearerToken(req: Request): string {
  const authHeader = req.headers.authorization || "";
  return authHeader.replace(/^Bearer\s+/i, "").trim();
}

function getSessionUser(req: Request, db: DatabaseFileSchema): DbUserRecord | null {
  const rawToken = getBearerToken(req);
  if (!rawToken) return null;
  const tokenHash = hashSessionToken(rawToken);
  const entry = db.sessions[tokenHash] || db.sessions[rawToken];
  if (!entry) return null;
  if (typeof entry === "string") {
    return db.users.find((u) => u.id === entry) || null;
  }
  if (entry.expiresAt <= Date.now()) {
    return null;
  }
  return db.users.find((u) => u.id === entry.userId) || null;
}

function orderBelongsToUser(order: PlatformOrder, user: DbUserRecord): boolean {
  if (order.userId && order.userId === user.id) return true;
  if (order.customer?.email && order.customer.email.toLowerCase() === user.email.toLowerCase()) {
    return true;
  }
  const uPhone = normalizePhone(user.phone);
  const oPhone = normalizePhone(order.customer?.phone || "");
  if (uPhone.length >= 10 && oPhone === uPhone) return true;
  return false;
}

const ALLOWED_STORE_KEYS: Array<keyof StoreData> = [
  "products",
  "categories",
  "banners",
  "announcement",
  "hero",
  "deliveryZones",
  "coupons",
  "siteSettings",
  "orders",
  "inquiries",
];

export function registerDatabaseRoutes(app: Express) {
  readDb();

  // 1. CUSTOMER SIGN UP (strictly creates standard "user" accounts only)
  app.post("/api/auth/signup", (req: Request, res: Response) => {
    if (!checkRateLimit(`signup:${clientIp(req)}`, 15, 15 * 60 * 1000)) {
      return res.status(429).json({ error: "Too many signup attempts. Please try again later." });
    }

    const { name, email, phone, password, address, cityLga, state } = req.body || {};
    const cleanEmail = String(email || "").trim().toLowerCase().slice(0, 150);
    const cleanName = String(name || "").trim().slice(0, 100);
    const cleanPhone = String(phone || "").trim().slice(0, 30);
    const rawPassword = String(password || "");

    if (!cleanName || !EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({ error: "Please provide a valid full name and email address." });
    }
    if (rawPassword.length < 6 || rawPassword.length > 128) {
      return res.status(400).json({ error: "Password must be between 6 and 128 characters." });
    }

    const db = readDb();
    const existing = db.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      return res.status(409).json({ error: "An account with this email already exists. Please sign in." });
    }

    const newUser: DbUserRecord = {
      id: `USR-${Date.now().toString().slice(-6)}`,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      passwordHash: hashPassword(rawPassword),
      role: "user",
      address: String(address || "").trim().slice(0, 200),
      cityLga: String(cityLga || "").trim().slice(0, 80),
      state: String(state || "Lagos State").trim().slice(0, 60),
      createdAt: new Date().toISOString(),
      lastSignedIn: new Date().toISOString(),
    };

    const token = createSessionToken(db, newUser);
    db.users.unshift(newUser);
    writeDb(db);

    return res.json({
      user: sanitizeUser(newUser),
      token,
    });
  });

  // 2. SIGN IN
  app.post("/api/auth/login", (req: Request, res: Response) => {
    if (!checkRateLimit(`login:${clientIp(req)}`, 25, 15 * 60 * 1000)) {
      return res.status(429).json({ error: "Too many login attempts. Please wait a few minutes." });
    }

    const { email, password } = req.body || {};
    const cleanEmail = String(email || "").trim().toLowerCase();
    const rawPassword = String(password || "");

    if (!cleanEmail || !rawPassword) {
      return res.status(400).json({ error: "Please enter both email and password." });
    }

    const db = readDb();
    const userIndex = db.users.findIndex((u) => u.email.toLowerCase() === cleanEmail);
    if (userIndex === -1) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const user = db.users[userIndex];
    if (user.role === "admin") {
      return res.status(403).json({ error: "Please use the private administrator portal to sign in." });
    }
    if (!verifyPassword(rawPassword, user.passwordHash)) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    user.lastSignedIn = new Date().toISOString();
    const token = createSessionToken(db, user);
    writeDb(db);

    return res.json({
      user: sanitizeUser(user),
      token,
    });
  });

  // 2b. DEDICATED ADMIN SIGN IN (strictly admin accounts + security access key + tight rate limit)
  app.post("/api/auth/admin-login", (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");

    if (!checkRateLimit(`admin-login:${clientIp(req)}`, 5, 15 * 60 * 1000)) {
      return res
        .status(429)
        .json({ error: "Too many administrator login attempts. Locked for 15 minutes." });
    }

    const { email, password, accessKey } = req.body || {};
    const cleanEmail = String(email || "").trim().toLowerCase();
    const rawPassword = String(password || "");
    const rawAccessKey = String(accessKey || "");

    if (!cleanEmail || !rawPassword || !rawAccessKey) {
      return res
        .status(400)
        .json({ error: "Please enter admin email, password, and security access key." });
    }

    const db = readDb();
    const user = db.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user || !verifyPassword(rawPassword, user.passwordHash)) {
      return res.status(401).json({ error: "Invalid administrator credentials or access key." });
    }
    if (user.role !== "admin") {
      return res.status(403).json({ error: "Access restricted to authorized farm administrators." });
    }
    if (!verifyAdminAccessKey(rawAccessKey)) {
      return res.status(401).json({ error: "Invalid administrator credentials or access key." });
    }

    user.lastSignedIn = new Date().toISOString();
    const token = createSessionToken(db, user);
    writeDb(db);

    return res.json({
      user: sanitizeUser(user),
      token,
    });
  });

  // 2c. LOG OUT
  app.post("/api/auth/logout", (req: Request, res: Response) => {
    const rawToken = getBearerToken(req);
    if (rawToken) {
      const db = readDb();
      const tokenHash = hashSessionToken(rawToken);
      let changed = false;
      if (db.sessions[tokenHash]) {
        delete db.sessions[tokenHash];
        changed = true;
      }
      if (db.sessions[rawToken]) {
        delete db.sessions[rawToken];
        changed = true;
      }
      if (changed) writeDb(db);
    }
    return res.json({ ok: true });
  });

  // 3. CURRENT USER SESSION
  app.get("/api/auth/me", (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    const db = readDb();
    const user = getSessionUser(req, db);
    return res.json({ user: user ? sanitizeUser(user) : null });
  });

  // 4. UPDATE OWN USER PROFILE (requires valid session)
  app.put("/api/auth/profile", (req: Request, res: Response) => {
    const db = readDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser) {
      return res.status(401).json({ error: "Please sign in to update your profile." });
    }

    const { name, phone, address, cityLga, state } = req.body || {};
    const idx = db.users.findIndex((u) => u.id === sessionUser.id);
    if (idx === -1) {
      return res.status(404).json({ error: "Account not found." });
    }

    db.users[idx] = {
      ...db.users[idx],
      name: name !== undefined ? String(name).trim().slice(0, 100) : db.users[idx].name,
      phone: phone !== undefined ? String(phone).trim().slice(0, 30) : db.users[idx].phone,
      address: address !== undefined ? String(address).trim().slice(0, 200) : db.users[idx].address,
      cityLga: cityLga !== undefined ? String(cityLga).trim().slice(0, 80) : db.users[idx].cityLga,
      state: state !== undefined ? String(state).trim().slice(0, 60) : db.users[idx].state,
    };
    writeDb(db);

    return res.json({ user: sanitizeUser(db.users[idx]) });
  });

  // 5. ADMIN-ONLY USER MANAGEMENT
  app.get("/api/users", (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    const db = readDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser || sessionUser.role !== "admin") {
      return res.status(403).json({ error: "Administrator access required." });
    }
    return res.json({
      users: db.users.map(sanitizeUser),
      maxAdmins: MAX_ADMINS,
      updatedAt: db.updatedAt,
    });
  });

  // 5b. ADMIN-ONLY: CREATE SECOND ADMIN ACCOUNT (MAX 2 ADMINS TOTAL)
  app.post("/api/admin/create-admin", (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");

    const db = readDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser || sessionUser.role !== "admin") {
      return res.status(403).json({ error: "Administrator access required." });
    }

    const adminCount = db.users.filter((u) => u.role === "admin").length;
    if (adminCount >= MAX_ADMINS) {
      return res.status(403).json({
        error: `Maximum of ${MAX_ADMINS} administrator accounts reached. Delete an existing admin first to add another.`,
      });
    }

    const { name, email, phone, password } = req.body || {};
    const cleanName = String(name || "").trim().slice(0, 100);
    const cleanEmail = String(email || "").trim().toLowerCase().slice(0, 150);
    const cleanPhone = String(phone || "").trim().slice(0, 30);
    const rawPassword = String(password || "");

    if (!cleanName || !cleanEmail || !rawPassword) {
      return res.status(400).json({ error: "Name, email, and password are required." });
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }
    if (rawPassword.length < 8) {
      return res.status(400).json({ error: "Admin password must be at least 8 characters." });
    }
    if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }

    const newAdmin: DbUserRecord = {
      id: `USR-ADMIN-${Math.floor(10 + Math.random() * 89)}`,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      passwordHash: hashPassword(rawPassword),
      role: "admin",
      address: "18, Oyetunde Adeboyege St., Obadore",
      cityLga: "Obadore / Alimosho",
      state: "Lagos State",
      createdAt: new Date().toISOString(),
      lastSignedIn: new Date().toISOString(),
    };

    db.users.unshift(newAdmin);
    writeDb(db);

    return res.json({
      ok: true,
      admin: sanitizeUser(newAdmin),
      users: db.users.map(sanitizeUser),
    });
  });

  // Role elevation is strictly disabled — regular users can NEVER be promoted to admin
  app.patch("/api/users/:id/role", (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    const db = readDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser || sessionUser.role !== "admin") {
      return res.status(403).json({ error: "Administrator access required." });
    }
    return res.status(403).json({
      error: "User role changes are disabled for security. Only an admin can create up to 2 dedicated admin accounts.",
    });
  });

  app.delete("/api/users/:id", (req: Request, res: Response) => {
    const db = readDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser || sessionUser.role !== "admin") {
      return res.status(403).json({ error: "Administrator access required." });
    }

    const { id } = req.params;
    const target = db.users.find((u) => u.id === id);
    if (!target) {
      return res.status(404).json({ error: "User not found." });
    }
    if (target.id === sessionUser.id) {
      return res.status(400).json({ error: "You cannot delete your own active admin account." });
    }
    const adminCount = db.users.filter((u) => u.role === "admin").length;
    if (target.role === "admin" && adminCount <= 1) {
      return res.status(400).json({ error: "Cannot delete the last administrator account." });
    }

    db.users = db.users.filter((u) => u.id !== id);
    Object.keys(db.sessions).forEach((tok) => {
      const entry = db.sessions[tok];
      const uid = typeof entry === "string" ? entry : entry.userId;
      if (uid === id) delete db.sessions[tok];
    });
    writeDb(db);
    return res.json({ users: db.users.map(sanitizeUser) });
  });

  // 6. STORE READ (SCOPED BY ROLE)
  app.get("/api/store", (req: Request, res: Response) => {
    const db = readDb();
    const sessionUser = getSessionUser(req, db);
    const isAdmin = sessionUser?.role === "admin";

    const scopedOrders = isAdmin
      ? db.store.orders
      : sessionUser
      ? db.store.orders.filter((o) => orderBelongsToUser(o, sessionUser))
      : [];

    const scopedInquiries = isAdmin ? db.store.inquiries : [];

    return res.json({
      store: {
        ...db.store,
        orders: scopedOrders,
        inquiries: scopedInquiries,
      },
      updatedAt: db.updatedAt,
    });
  });

  // 7. CUSTOMER ORDER SUBMISSION (SERVER-VERIFIED PRICING, STOCK & STATUS)
  app.post("/api/orders", (req: Request, res: Response) => {
    if (!checkRateLimit(`order:${clientIp(req)}`, 20, 10 * 60 * 1000)) {
      return res.status(429).json({ error: "Too many orders submitted. Please wait a moment." });
    }

    const incoming = req.body?.order as PlatformOrder | undefined;
    if (
      !incoming ||
      !incoming.orderId ||
      !incoming.customer?.fullName ||
      !incoming.customer?.phone ||
      !Array.isArray(incoming.items) ||
      incoming.items.length === 0
    ) {
      return res.status(400).json({ error: "Invalid order payload." });
    }

    const db = readDb();
    const sessionUser = getSessionUser(req, db);

    // Recompute line items & prices authoritatively from server catalog
    const verifiedItems: PlatformOrder["items"] = [];
    let verifiedSubtotal = 0;
    let verifiedCartCount = 0;

    for (const item of incoming.items) {
      const qty = Math.floor(Number(item.quantity));
      if (!Number.isFinite(qty) || qty < 1 || qty > 500) {
        return res.status(400).json({ error: "Invalid item quantity." });
      }
      const catalogProduct = db.store.products.find((p) => p.id === item.product?.id);
      if (!catalogProduct) {
        return res.status(400).json({ error: "One or more items in your basket are no longer available." });
      }
      if (!catalogProduct.inStock || catalogProduct.stockCount < qty) {
        return res.status(400).json({
          error: `${catalogProduct.name} only has ${catalogProduct.stockCount} available right now.`,
        });
      }

      let verifiedCut: { id: string; label: string; extraPrice?: number } | null = null;
      let cutExtra = 0;
      if (item.selectedCut?.id && Array.isArray(catalogProduct.cutOptions)) {
        const matchedCut = catalogProduct.cutOptions.find((c) => c.id === item.selectedCut?.id);
        if (matchedCut) {
          verifiedCut = {
            id: matchedCut.id,
            label: matchedCut.label,
            extraPrice: matchedCut.extraPrice,
          };
          cutExtra = matchedCut.extraPrice || 0;
        }
      }

      const unitPrice = catalogProduct.price + cutExtra;
      verifiedSubtotal += unitPrice * qty;
      verifiedCartCount += qty;

      verifiedItems.push({
        cartItemId: String(item.cartItemId || `${catalogProduct.id}__${verifiedCut?.id || "whole"}__`),
        product: catalogProduct,
        quantity: qty,
        selectedCut: verifiedCut,
        specialNote: item.specialNote ? String(item.specialNote).trim().slice(0, 200) : "",
        unitPrice,
      });
    }

    // Recompute delivery fee authoritatively
    const matchedZone =
      db.store.deliveryZones.find((z) => z.id === incoming.deliveryZone?.id) ||
      db.store.deliveryZones[0];
    const freeThreshold = db.store.siteSettings.freeShippingThreshold || 50000;
    const verifiedDeliveryFee =
      verifiedSubtotal >= freeThreshold ? 0 : matchedZone ? matchedZone.price : 0;

    // Recompute coupon discount authoritatively
    let verifiedDiscount = 0;
    let appliedCode: string | undefined;
    if (incoming.couponCode) {
      const cleanCode = String(incoming.couponCode).trim().toUpperCase();
      const matchedCoupon = db.store.coupons.find((c) => c.code === cleanCode && c.active);
      if (matchedCoupon) {
        verifiedDiscount = Math.round((verifiedSubtotal * matchedCoupon.discountPercent) / 100);
        appliedCode = matchedCoupon.code;
      }
    }

    const verifiedTotal = Math.max(0, verifiedSubtotal + verifiedDeliveryFee - verifiedDiscount);
    const paymentMethodStr = String(incoming.paymentMethod || "Cash / POS on Delivery").slice(0, 80);
    const initialStatus = paymentMethodStr.toLowerCase().includes("bank transfer")
      ? "Verification Pending"
      : "Payment Confirmed";

    const savedOrder: PlatformOrder = {
      orderId: String(incoming.orderId).slice(0, 32),
      userId: sessionUser?.id || undefined,
      createdAt: new Date().toISOString(),
      customer: {
        fullName: String(incoming.customer.fullName).trim().slice(0, 100),
        phone: String(incoming.customer.phone).trim().slice(0, 30),
        email: String(incoming.customer.email || "").trim().slice(0, 150),
        address: String(incoming.customer.address || "").trim().slice(0, 220),
        cityLga: String(incoming.customer.cityLga || "").trim().slice(0, 80),
        state: String(incoming.customer.state || "Lagos State").trim().slice(0, 60),
        deliverySlot: String(incoming.customer.deliverySlot || "Morning Dispatch").slice(0, 80),
        deliveryNotes: incoming.customer.deliveryNotes
          ? String(incoming.customer.deliveryNotes).trim().slice(0, 250)
          : undefined,
        senderBank: incoming.customer.senderBank
          ? String(incoming.customer.senderBank).trim().slice(0, 80)
          : undefined,
        senderName: incoming.customer.senderName
          ? String(incoming.customer.senderName).trim().slice(0, 100)
          : undefined,
      },
      items: verifiedItems,
      cartCount: verifiedCartCount,
      subtotal: verifiedSubtotal,
      deliveryFee: verifiedDeliveryFee,
      couponCode: appliedCode,
      discountAmount: verifiedDiscount,
      total: verifiedTotal,
      deliveryZone: matchedZone,
      paymentMethod: paymentMethodStr,
      paymentStatus: initialStatus,
    };

    // Decrement stock atomically
    for (const item of verifiedItems) {
      const prod = db.store.products.find((p) => p.id === item.product.id);
      if (prod) {
        prod.stockCount = Math.max(0, prod.stockCount - item.quantity);
        if (prod.stockCount === 0) {
          prod.inStock = false;
        }
      }
    }

    db.store.orders = [savedOrder, ...db.store.orders.filter((o) => o.orderId !== savedOrder.orderId)];
    writeDb(db);

    return res.json({
      ok: true,
      order: savedOrder,
      updatedAt: db.updatedAt,
    });
  });

  // 8. CUSTOMER INQUIRY SUBMISSION
  app.post("/api/inquiries", (req: Request, res: Response) => {
    if (!checkRateLimit(`inquiry:${clientIp(req)}`, 10, 15 * 60 * 1000)) {
      return res.status(429).json({ error: "Too many messages sent. Please wait a few minutes." });
    }

    const incoming = req.body?.inquiry as Partial<CustomerInquiry> | undefined;
    if (!incoming || !incoming.name || !incoming.phone || !incoming.message) {
      return res.status(400).json({ error: "Name, phone, and message are required." });
    }

    const db = readDb();
    const newInquiry: CustomerInquiry = {
      id: `INQ-${Math.floor(100 + Math.random() * 900)}`,
      name: String(incoming.name).trim().slice(0, 100),
      phone: String(incoming.phone).trim().slice(0, 30),
      email: String(incoming.email || "").trim().slice(0, 150),
      inquiryType: String(incoming.inquiryType || "retail").slice(0, 40),
      message: String(incoming.message).trim().slice(0, 1500),
      status: "New",
      createdAt: new Date().toISOString(),
    };

    db.store.inquiries = [newInquiry, ...db.store.inquiries];
    writeDb(db);

    return res.json({
      ok: true,
      inquiry: newInquiry,
      updatedAt: db.updatedAt,
    });
  });

  // 9. ADMIN-ONLY STORE UPDATE (ALLOWLISTED & SANITIZED KEYS — BLOCKS TAMPERING)
  app.put("/api/store", (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    const db = readDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser || sessionUser.role !== "admin") {
      return res.status(403).json({ error: "Administrator access required." });
    }

    const { store } = req.body || {};
    if (!store || typeof store !== "object" || Array.isArray(store)) {
      return res.status(400).json({ error: "Invalid store payload." });
    }

    const sanitizedUpdate: Partial<StoreData> = {};
    for (const key of ALLOWED_STORE_KEYS) {
      if (Object.prototype.hasOwnProperty.call(store, key)) {
        if (key === "siteSettings") {
          sanitizedUpdate.siteSettings = sanitizeSiteSettings(store.siteSettings, db.store.siteSettings);
        } else if (key === "products" && Array.isArray(store.products)) {
          sanitizedUpdate.products = store.products.map((p: any) => ({
            ...p,
            image: isSafeImageSrc(p?.image) ? p.image : "/images/chicken-board.jpg",
            gallery: Array.isArray(p?.gallery)
              ? p.gallery.filter((g: any) => isSafeImageSrc(g))
              : ["/images/chicken-board.jpg"],
          }));
        } else if (key === "banners" && Array.isArray(store.banners)) {
          sanitizedUpdate.banners = store.banners.map((b: any) => ({
            ...b,
            image: isSafeImageSrc(b?.image) ? b.image : "/images/chicken-board.jpg",
            ctaLink: isSafeLinkHref(b?.ctaLink) ? b.ctaLink : "/shop",
          }));
        } else if (key === "categories" && Array.isArray(store.categories)) {
          sanitizedUpdate.categories = store.categories.map((c: any) => ({
            ...c,
            image: isSafeImageSrc(c?.image) ? c.image : "/images/farm-flock.jpg",
          }));
        } else if (key === "hero" && store.hero && typeof store.hero === "object") {
          sanitizedUpdate.hero = {
            ...db.store.hero,
            ...store.hero,
            heroImage: isSafeImageSrc(store.hero.heroImage)
              ? store.hero.heroImage
              : db.store.hero.heroImage,
            primaryCtaLink: isSafeLinkHref(store.hero.primaryCtaLink)
              ? store.hero.primaryCtaLink
              : "/shop",
          };
        } else if (key === "announcement" && store.announcement && typeof store.announcement === "object") {
          sanitizedUpdate.announcement = {
            ...db.store.announcement,
            ...store.announcement,
            ctaLink: isSafeLinkHref(store.announcement.ctaLink)
              ? store.announcement.ctaLink
              : "/shop",
          };
        } else {
          (sanitizedUpdate as any)[key] = store[key];
        }
      }
    }

    db.store = {
      ...db.store,
      ...sanitizedUpdate,
    };
    writeDb(db);

    return res.json({
      ok: true,
      updatedAt: db.updatedAt,
    });
  });

  // 10. ADMIN-ONLY FACTORY STORE RESET
  app.post("/api/admin/reset", (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    const db = readDb();
    const sessionUser = getSessionUser(req, db);
    if (!sessionUser || sessionUser.role !== "admin") {
      return res.status(403).json({ error: "Administrator access required." });
    }

    db.store = createDefaultStore();
    writeDb(db);

    return res.json({
      ok: true,
      store: db.store,
      updatedAt: db.updatedAt,
    });
  });
}
