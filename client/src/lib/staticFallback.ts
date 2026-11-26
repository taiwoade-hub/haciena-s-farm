import { createDefaultStore, type StoreData } from "@shared/defaultStore";

export const STATIC_STORE_KEY = "haciendas_static_store_v1";
const STATIC_USERS_KEY = "haciendas_static_users_v1";

// SHA-256 digests for static-host fallback (used ONLY when /api/* backend is absent, e.g. GitHub Pages)
const PRIMARY_ADMIN_EMAIL_HASH =
  "903b554ce3a8812a1f6500341eef2645b8c38e03baa7c8892c235ea4301fd08d";
const PRIMARY_ADMIN_PW_HASH =
  "ad8c01972e3fd0edbfaea68f96540b9c02c4eaf894f237cf2c99e5c9d03f35b7";
const ADMIN_ACCESS_KEY_HASH =
  "4ed432ce20b3a40e277a9204d85b285d473de95629ba0435dc689fdc34da9eda";

export type StaticUserRecord = {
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

export function isJsonResponse(res: Response): boolean {
  const ct = res.headers.get("content-type") || "";
  return ct.toLowerCase().includes("application/json");
}

export async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function readStaticUsers(): StaticUserRecord[] {
  try {
    const raw = localStorage.getItem(STATIC_USERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  const seeded: StaticUserRecord[] = [
    {
      id: "USR-ADMIN-01",
      name: "Hacienda's Farm Admin",
      email: "animalhaciendafarm@gmail.com",
      phone: "09162423414",
      passwordHash: PRIMARY_ADMIN_PW_HASH,
      role: "admin",
      address: "18, Oyetunde Adeboyege St., Obadore",
      cityLga: "Obadore / Alimosho",
      state: "Lagos State",
      createdAt: "2026-01-10T08:00:00.000Z",
      lastSignedIn: new Date().toISOString(),
    },
  ];
  writeStaticUsers(seeded);
  return seeded;
}

export function writeStaticUsers(users: StaticUserRecord[]): void {
  try {
    localStorage.setItem(STATIC_USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore
  }
}

export async function verifyStaticAdminCredentials(
  email: string,
  password: string,
  accessKey: string
): Promise<{ ok: boolean; user?: Omit<StaticUserRecord, "passwordHash">; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  const [emailHash, pwHash, keyHash] = await Promise.all([
    sha256Hex(cleanEmail),
    sha256Hex(`hf_pw_v1:${password}`),
    sha256Hex(`hf_key_v1:${accessKey.trim()}`),
  ]);

  if (keyHash !== ADMIN_ACCESS_KEY_HASH) {
    return { ok: false, error: "Invalid administrator credentials or access key." };
  }

  const users = readStaticUsers();
  const matched = users.find((u) => u.email.toLowerCase() === cleanEmail);

  if (matched) {
    if (matched.role !== "admin") {
      return { ok: false, error: "Access restricted to authorized farm administrators." };
    }
    if (matched.passwordHash !== pwHash) {
      return { ok: false, error: "Invalid administrator credentials or access key." };
    }
    matched.lastSignedIn = new Date().toISOString();
    writeStaticUsers(users);
    const { passwordHash: _pw, ...pub } = matched;
    return { ok: true, user: pub };
  }

  if (emailHash === PRIMARY_ADMIN_EMAIL_HASH && pwHash === PRIMARY_ADMIN_PW_HASH) {
    const { passwordHash: _pw, ...pub } = users[0];
    return { ok: true, user: pub };
  }

  return { ok: false, error: "Invalid administrator credentials or access key." };
}

export function readStaticStore(): StoreData {
  try {
    const raw = localStorage.getItem(STATIC_STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoreData;
      if (parsed && Array.isArray(parsed.products)) {
        return {
          ...createDefaultStore(),
          ...parsed,
          orders: Array.isArray(parsed.orders) ? parsed.orders : [],
          inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
        };
      }
    }
  } catch {
    // ignore
  }
  const fresh = createDefaultStore();
  writeStaticStore(fresh);
  return fresh;
}

export function writeStaticStore(store: StoreData): void {
  try {
    localStorage.setItem(STATIC_STORE_KEY, JSON.stringify(store));
  } catch {
    // ignore
  }
}
