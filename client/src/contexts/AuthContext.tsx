import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  isJsonResponse,
  readStaticUsers,
  sha256Hex,
  verifyStaticAdminCredentials,
  writeStaticUsers,
} from "../lib/staticFallback";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "user" | "admin";
  address: string;
  cityLga: string;
  state: string;
  createdAt: string;
  lastSignedIn: string;
};

type SignupInput = {
  name: string;
  email: string;
  phone: string;
  password: string;
  address?: string;
  cityLga?: string;
  state?: string;
};

type CreateAdminInput = {
  name: string;
  email: string;
  phone?: string;
  password: string;
};

type AuthContextType = {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  allUsers: AuthUser[];
  login: (email: string, password: string) => Promise<{ ok: boolean; user?: AuthUser; error?: string }>;
  adminLogin: (
    email: string,
    password: string,
    accessKey: string
  ) => Promise<{ ok: boolean; user?: AuthUser; error?: string }>;
  signup: (input: SignupInput) => Promise<{ ok: boolean; user?: AuthUser; error?: string }>;
  createAdminAccount: (input: CreateAdminInput) => Promise<{ ok: boolean; error?: string }>;
  updateProfile: (updates: Partial<AuthUser>) => Promise<void>;
  logout: () => Promise<void>;
  refreshUsers: () => Promise<void>;
  deleteUserRecord: (userId: string) => Promise<void>;
};

const AUTH_TOKEN_KEY = "haciendas_auth_token_v3";
const AUTH_USER_KEY = "haciendas_auth_user_v3";
export const SYNC_CHANNEL_NAME = "haciendas_farm_sync_v1";

export function broadcastSync(reason: string) {
  try {
    if (typeof BroadcastChannel !== "undefined") {
      const ch = new BroadcastChannel(SYNC_CHANNEL_NAME);
      ch.postMessage({ reason, ts: Date.now() });
      ch.close();
    }
    localStorage.setItem("haciendas_last_sync", `${reason}:${Date.now()}`);
  } catch {
    // ignore storage/channel errors
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Never restore admin sessions from storage — admins MUST always re-authenticate on refresh
  const [token, setToken] = useState<string | null>(() => {
    try {
      const savedUserRaw = localStorage.getItem(AUTH_USER_KEY);
      const savedUser = savedUserRaw ? (JSON.parse(savedUserRaw) as AuthUser) : null;
      if (savedUser?.role === "admin") {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(AUTH_USER_KEY);
        return null;
      }
      return localStorage.getItem(AUTH_TOKEN_KEY);
    } catch {
      return null;
    }
  });

  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_USER_KEY);
      if (!saved) return null;
      const parsed = JSON.parse(saved) as AuthUser;
      if (parsed?.role === "admin") {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(AUTH_USER_KEY);
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  });

  const [allUsers, setAllUsers] = useState<AuthUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const persistSession = (nextUser: AuthUser | null, nextToken: string | null) => {
    setUser(nextUser);
    setToken(nextToken);
    try {
      // Only persist standard customer sessions across refresh; admin sessions stay strictly in memory
      if (nextUser && nextToken && nextUser.role === "user") {
        localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));
      } else {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(AUTH_USER_KEY);
      }
    } catch {
      // ignore storage errors
    }
  };

  const refreshUsers = useCallback(
    async (explicitToken?: string | null) => {
      const activeToken = explicitToken ?? token;
      if (!activeToken) {
        setAllUsers([]);
        return;
      }
      try {
        const res = await fetch("/api/users", {
          headers: { Authorization: `Bearer ${activeToken}` },
        });
        if (res.ok && isJsonResponse(res)) {
          const data = await res.json();
          if (Array.isArray(data.users)) {
            setAllUsers(data.users);
          }
        } else if (!isJsonResponse(res)) {
          const staticUsers = readStaticUsers().map(({ passwordHash: _pw, ...u }) => u);
          setAllUsers(staticUsers);
        } else if (res.status === 401 || res.status === 403) {
          setAllUsers([]);
        }
      } catch {
        const staticUsers = readStaticUsers().map(({ passwordHash: _pw, ...u }) => u);
        setAllUsers(staticUsers);
      }
    },
    [token]
  );

  // Verify stored customer token against server on mount (customers stay logged in across refreshes)
  useEffect(() => {
    let active = true;
    const initSession = async () => {
      try {
        const savedToken = localStorage.getItem(AUTH_TOKEN_KEY);
        if (savedToken) {
          const res = await fetch("/api/auth/me", {
            headers: { Authorization: `Bearer ${savedToken}` },
          });
          if (res.ok && isJsonResponse(res)) {
            const data = await res.json();
            if (active) {
              if (data.user && data.user.role === "user") {
                persistSession(data.user, savedToken);
              } else {
                // Expired, invalid, or admin token -> never persist across refresh
                if (data.user?.role === "admin") {
                  fetch("/api/auth/logout", {
                    method: "POST",
                    headers: { Authorization: `Bearer ${savedToken}` },
                  }).catch(() => {});
                }
                persistSession(null, null);
              }
            }
          }
        }
      } catch {
        // keep cached customer user if offline
      } finally {
        if (active) setIsLoading(false);
      }
    };
    initSession();
    return () => {
      active = false;
    };
  }, []);

  // Revoke admin session on server whenever admin refreshes or closes the tab
  useEffect(() => {
    if (user?.role !== "admin" || !token) return;
    const revokeOnUnload = () => {
      try {
        fetch("/api/auth/logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          keepalive: true,
        }).catch(() => {});
      } catch {
        // ignore
      }
    };
    window.addEventListener("beforeunload", revokeOnUnload);
    window.addEventListener("pagehide", revokeOnUnload);
    return () => {
      window.removeEventListener("beforeunload", revokeOnUnload);
      window.removeEventListener("pagehide", revokeOnUnload);
    };
  }, [user?.role, token]);

  // Keep admin user list synced across tabs & focus
  useEffect(() => {
    if (user?.role !== "admin" || !token) return;

    const handleSync = () => {
      refreshUsers(token);
    };

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channel.onmessage = handleSync;
    }
    window.addEventListener("focus", handleSync);
    window.addEventListener("storage", handleSync);

    return () => {
      channel?.close();
      window.removeEventListener("focus", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, [user?.role, token, refreshUsers]);

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (isJsonResponse(res)) {
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || "Invalid email or password." };
        }
        persistSession(data.user, data.token);
        setAllUsers([]);
        broadcastSync("auth-login");
        toast.success(`Welcome back, ${data.user.name.split(" ")[0]}!`);
        return { ok: true, user: data.user as AuthUser };
      }
    } catch {
      // fall through to static host fallback
    }

    // Static host (GitHub Pages) fallback
    const cleanEmail = email.trim().toLowerCase();
    const pwHash = await sha256Hex(`hf_pw_v1:${password}`);
    const users = readStaticUsers();
    const found = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!found || found.passwordHash !== pwHash) {
      return { ok: false, error: "Invalid email or password." };
    }
    if (found.role === "admin") {
      return { ok: false, error: "Please use the private administrator portal to sign in." };
    }
    found.lastSignedIn = new Date().toISOString();
    writeStaticUsers(users);
    const { passwordHash: _pw, ...pub } = found;
    persistSession(pub, `static-user-${pub.id}`);
    setAllUsers([]);
    broadcastSync("auth-login");
    toast.success(`Welcome back, ${pub.name.split(" ")[0]}!`);
    return { ok: true, user: pub };
  };

  const adminLogin = async (email: string, password: string, accessKey: string) => {
    try {
      const res = await fetch("/api/auth/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, accessKey }),
      });
      if (isJsonResponse(res)) {
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || "Invalid administrator credentials." };
        }
        persistSession(data.user, data.token);
        await refreshUsers(data.token);
        broadcastSync("admin-login");
        toast.success("Signed in to Hacienda's Farm Admin");
        return { ok: true, user: data.user as AuthUser };
      }
    } catch {
      // fall through to static host fallback
    }

    // Static host (GitHub Pages) fallback — admin session remains strictly in memory
    const check = await verifyStaticAdminCredentials(email, password, accessKey);
    if (!check.ok || !check.user) {
      return { ok: false, error: check.error || "Invalid administrator credentials or access key." };
    }
    const memToken = `static-admin-${Date.now()}`;
    persistSession(check.user, memToken);
    setAllUsers(readStaticUsers().map(({ passwordHash: _pw, ...u }) => u));
    broadcastSync("admin-login");
    toast.success("Signed in to Hacienda's Farm Admin");
    return { ok: true, user: check.user };
  };

  const signup = async (input: SignupInput) => {
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (isJsonResponse(res)) {
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || "Could not create account." };
        }
        persistSession(data.user, data.token);
        setAllUsers([]);
        broadcastSync("user-signup");
        toast.success(`Welcome to Hacienda's Farm, ${data.user.name.split(" ")[0]}!`);
        return { ok: true, user: data.user as AuthUser };
      }
    } catch {
      // fall through to static host fallback
    }

    // Static host (GitHub Pages) fallback
    const cleanEmail = input.email.trim().toLowerCase();
    const users = readStaticUsers();
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: "An account with this email already exists." };
    }
    const pwHash = await sha256Hex(`hf_pw_v1:${input.password}`);
    const newUser = {
      id: `USR-${Math.floor(1000 + Math.random() * 9000)}`,
      name: input.name.trim(),
      email: cleanEmail,
      phone: input.phone.trim(),
      passwordHash: pwHash,
      role: "user" as const,
      address: input.address || "",
      cityLga: input.cityLga || "",
      state: input.state || "Lagos State",
      createdAt: new Date().toISOString(),
      lastSignedIn: new Date().toISOString(),
    };
    writeStaticUsers([newUser, ...users]);
    const { passwordHash: _pw, ...pub } = newUser;
    persistSession(pub, `static-user-${pub.id}`);
    setAllUsers([]);
    broadcastSync("user-signup");
    toast.success(`Welcome to Hacienda's Farm, ${pub.name.split(" ")[0]}!`);
    return { ok: true, user: pub };
  };

  const updateProfile = async (updates: Partial<AuthUser>) => {
    if (!user || !token) return;
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const data = await res.json();
        persistSession(data.user, token);
        broadcastSync("profile-updated");
        toast.success("Delivery profile saved");
      } else {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || "Could not update profile");
      }
    } catch {
      toast.error("Unable to save profile right now");
    }
  };

  const logout = async () => {
    const currentToken = token;
    persistSession(null, null);
    setAllUsers([]);
    if (currentToken) {
      fetch("/api/auth/logout", {
        method: "POST",
        headers: { Authorization: `Bearer ${currentToken}` },
      }).catch(() => {});
    }
    broadcastSync("auth-logout");
    toast.info("Signed out");
  };

  const createAdminAccount = async (input: CreateAdminInput) => {
    if (!token || user?.role !== "admin") {
      return { ok: false, error: "Administrator access required." };
    }
    try {
      const res = await fetch("/api/admin/create-admin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not create admin account");
        return { ok: false, error: data.error || "Could not create admin account" };
      }
      if (Array.isArray(data.users)) {
        setAllUsers(data.users);
      }
      broadcastSync("admin-created");
      toast.success("Second administrator account created");
      return { ok: true };
    } catch {
      toast.error("Failed to create administrator account");
      return { ok: false, error: "Failed to create administrator account" };
    }
  };

  const deleteUserRecord = async (userId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not delete user");
        return;
      }
      setAllUsers(data.users);
      broadcastSync("user-deleted");
      toast.info("User removed");
    } catch {
      toast.error("Failed to delete user");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        allUsers,
        login,
        adminLogin,
        signup,
        createAdminAccount,
        updateProfile,
        logout,
        refreshUsers,
        deleteUserRecord,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
