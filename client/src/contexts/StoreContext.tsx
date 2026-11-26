import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  AnnouncementConfig,
  CategoryItem,
  CouponItem,
  createDefaultStore,
  CustomerInquiry,
  defaultCutOptions,
  DeliveryZoneItem,
  HeroConfig,
  OrderStatus,
  PlatformOrder,
  Product,
  PromoBanner,
  SiteSettings,
  StoreData,
} from "@shared/defaultStore";
import { toast } from "sonner";
import { isJsonResponse, readStaticStore, writeStaticStore } from "../lib/staticFallback";
import { broadcastSync, SYNC_CHANNEL_NAME, useAuth } from "./AuthContext";

export type {
  AnnouncementConfig,
  CategoryItem,
  CouponItem,
  CustomerInquiry,
  DeliveryZoneItem,
  HeroConfig,
  OrderStatus,
  PlatformOrder,
  PromoBanner,
  SiteSettings,
};

type StoreContextType = StoreData & {
  lastSyncedAt: string | null;
  isSyncing: boolean;
  refreshStore: () => Promise<void>;
  // Products CRUD (Admin)
  addProduct: (product: Omit<Product, "id"> & { id?: string }) => Product;
  updateProduct: (id: string, updates: Partial<Product>, silent?: boolean) => void;
  deleteProduct: (id: string) => void;
  toggleProductStock: (id: string) => void;
  // Banners CRUD (Admin)
  addBanner: (banner: Omit<PromoBanner, "id" | "createdAt">) => void;
  updateBanner: (id: string, updates: Partial<PromoBanner>) => void;
  deleteBanner: (id: string) => void;
  toggleBannerActive: (id: string) => void;
  // Hero & Announcement (Admin)
  updateAnnouncement: (updates: Partial<AnnouncementConfig>) => void;
  updateHero: (updates: Partial<HeroConfig>) => void;
  // Categories CRUD (Admin)
  addCategory: (cat: CategoryItem) => void;
  updateCategory: (slug: string, updates: Partial<CategoryItem>) => void;
  deleteCategory: (slug: string) => void;
  // Delivery Zones & Coupons (Admin)
  addDeliveryZone: (zone: Omit<DeliveryZoneItem, "id">) => void;
  updateDeliveryZone: (id: string, updates: Partial<DeliveryZoneItem>, silent?: boolean) => void;
  deleteDeliveryZone: (id: string) => void;
  addCoupon: (coupon: CouponItem) => void;
  toggleCoupon: (code: string) => void;
  deleteCoupon: (code: string) => void;
  // Orders & Inquiries (Customer submit + Admin manage)
  recordOrder: (order: PlatformOrder) => Promise<{ ok: boolean; order?: PlatformOrder; error?: string }>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  deleteOrder: (orderId: string) => void;
  addInquiry: (inq: Omit<CustomerInquiry, "id" | "status" | "createdAt">) => Promise<void>;
  updateInquiryStatus: (id: string, status: CustomerInquiry["status"]) => void;
  deleteInquiry: (id: string) => void;
  // Site Settings & Factory Reset (Admin)
  updateSiteSettings: (updates: Partial<SiteSettings>) => void;
  resetPlatformToDefaults: () => Promise<void>;
};

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { user, token } = useAuth();
  const [state, setState] = useState<StoreData>(() => ({
    ...createDefaultStore(),
    orders: [],
    inquiries: [],
  }));
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const stateRef = useRef(state);
  stateRef.current = state;

  const refreshStore = useCallback(async () => {
    setIsSyncing(true);
    try {
      const headers: HeadersInit = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch("/api/store", { headers });
      if (res.ok && isJsonResponse(res)) {
        const data = await res.json();
        if (data?.store && Array.isArray(data.store.products)) {
          setState((prev) => ({
            ...prev,
            ...data.store,
            orders: Array.isArray(data.store.orders) ? data.store.orders : [],
            inquiries: Array.isArray(data.store.inquiries) ? data.store.inquiries : [],
          }));
          if (data.updatedAt) setLastSyncedAt(data.updatedAt);
        }
      } else if (!isJsonResponse(res)) {
        const localStore = readStaticStore();
        setState(localStore);
        setLastSyncedAt(new Date().toISOString());
      }
    } catch {
      const localStore = readStaticStore();
      setState(localStore);
      setLastSyncedAt(new Date().toISOString());
    } finally {
      setIsSyncing(false);
    }
  }, [token]);

  // Re-sync whenever auth state changes (login, logout, role switch)
  useEffect(() => {
    refreshStore();
  }, [refreshStore, user?.id, user?.role]);

  // Live sync across tabs, window focus, and lightweight background polling (every 10s when visible)
  useEffect(() => {
    const handleLiveSync = () => {
      if (document.visibilityState === "visible") {
        refreshStore();
      }
    };

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channel.onmessage = () => refreshStore();
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === "haciendas_last_sync") {
        refreshStore();
      }
    };

    window.addEventListener("focus", handleLiveSync);
    document.addEventListener("visibilitychange", handleLiveSync);
    window.addEventListener("storage", onStorage);

    const interval = window.setInterval(handleLiveSync, 10000);

    return () => {
      channel?.close();
      window.removeEventListener("focus", handleLiveSync);
      document.removeEventListener("visibilitychange", handleLiveSync);
      window.removeEventListener("storage", onStorage);
      window.clearInterval(interval);
    };
  }, [refreshStore]);

  // Persist admin mutations to server DB and notify all tabs immediately
  const persistAdminStore = useCallback(
    async (nextState: StoreData) => {
      if (!token || user?.role !== "admin") return;
      try {
        const res = await fetch("/api/store", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ store: nextState }),
        });
        if (res.ok && isJsonResponse(res)) {
          const data = await res.json();
          if (data.updatedAt) setLastSyncedAt(data.updatedAt);
          broadcastSync("admin-store-update");
        } else if (!isJsonResponse(res)) {
          writeStaticStore(nextState);
          setLastSyncedAt(new Date().toISOString());
          broadcastSync("admin-store-update");
        } else {
          toast.error("Admin session expired. Please sign in again.");
        }
      } catch {
        writeStaticStore(nextState);
        broadcastSync("admin-store-update");
      }
    },
    [token, user?.role]
  );

  const commitAdminUpdate = useCallback(
    (updater: (prev: StoreData) => StoreData) => {
      const next = updater(stateRef.current);
      stateRef.current = next;
      setState(next);
      void persistAdminStore(next);
    },
    [persistAdminStore]
  );

  // Compute live item counts on categories
  const computedCategories = useMemo(() => {
    return state.categories.map((cat) => ({
      ...cat,
      itemCount: state.products.filter((p) => p.category === cat.slug).length,
    }));
  }, [state.categories, state.products]);

  // PRODUCTS CRUD
  const addProduct = (input: Omit<Product, "id"> & { id?: string }) => {
    const slugId =
      input.id?.trim() ||
      `${input.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")}-${Math.floor(100 + Math.random() * 900)}`;

    const newProduct: Product = {
      ...input,
      id: slugId,
      gallery: input.gallery && input.gallery.length > 0 ? input.gallery : [input.image],
      cutOptions: input.cutOptions ?? defaultCutOptions,
    };

    commitAdminUpdate((prev) => ({
      ...prev,
      products: [newProduct, ...prev.products],
    }));
    toast.success(`Added "${newProduct.name}" to catalog`);
    return newProduct;
  };

  const updateProduct = (id: string, updates: Partial<Product>, silent = false) => {
    commitAdminUpdate((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
    if (!silent) toast.success("Product updated");
  };

  const deleteProduct = (id: string) => {
    const target = stateRef.current.products.find((p) => p.id === id);
    commitAdminUpdate((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
    }));
    toast.info(target ? `Deleted "${target.name}"` : "Product deleted");
  };

  const toggleProductStock = (id: string) => {
    commitAdminUpdate((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === id
          ? { ...p, inStock: !p.inStock, stockCount: !p.inStock ? Math.max(25, p.stockCount) : 0 }
          : p
      ),
    }));
  };

  // BANNERS CRUD
  const addBanner = (bannerInput: Omit<PromoBanner, "id" | "createdAt">) => {
    const newBanner: PromoBanner = {
      ...bannerInput,
      id: `banner-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    commitAdminUpdate((prev) => ({
      ...prev,
      banners: [newBanner, ...prev.banners],
    }));
    toast.success("Banner published");
  };

  const updateBanner = (id: string, updates: Partial<PromoBanner>) => {
    commitAdminUpdate((prev) => ({
      ...prev,
      banners: prev.banners.map((b) => (b.id === id ? { ...b, ...updates } : b)),
    }));
    toast.success("Banner updated");
  };

  const deleteBanner = (id: string) => {
    commitAdminUpdate((prev) => ({
      ...prev,
      banners: prev.banners.filter((b) => b.id !== id),
    }));
    toast.info("Banner removed");
  };

  const toggleBannerActive = (id: string) => {
    commitAdminUpdate((prev) => ({
      ...prev,
      banners: prev.banners.map((b) => (b.id === id ? { ...b, active: !b.active } : b)),
    }));
  };

  // HERO & ANNOUNCEMENT
  const updateAnnouncement = (updates: Partial<AnnouncementConfig>) => {
    commitAdminUpdate((prev) => ({
      ...prev,
      announcement: { ...prev.announcement, ...updates },
    }));
    toast.success("Announcement updated");
  };

  const updateHero = (updates: Partial<HeroConfig>) => {
    commitAdminUpdate((prev) => ({
      ...prev,
      hero: { ...prev.hero, ...updates },
    }));
    toast.success("Homepage hero updated");
  };

  // CATEGORIES CRUD
  const addCategory = (cat: CategoryItem) => {
    commitAdminUpdate((prev) => ({
      ...prev,
      categories: [...prev.categories.filter((c) => c.slug !== cat.slug), cat],
    }));
    toast.success(`Category "${cat.name}" saved`);
  };

  const updateCategory = (slug: string, updates: Partial<CategoryItem>) => {
    commitAdminUpdate((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.slug === slug ? { ...c, ...updates } : c)),
    }));
    toast.success("Category updated");
  };

  const deleteCategory = (slug: string) => {
    commitAdminUpdate((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.slug !== slug),
    }));
    toast.info("Category removed");
  };

  // DELIVERY ZONES & COUPONS
  const addDeliveryZone = (zone: Omit<DeliveryZoneItem, "id">) => {
    const id =
      zone.label
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 24) +
      "-" +
      Math.floor(10 + Math.random() * 89);
    commitAdminUpdate((prev) => ({
      ...prev,
      deliveryZones: [...prev.deliveryZones, { ...zone, id }],
    }));
    toast.success("Delivery zone added");
  };

  const updateDeliveryZone = (id: string, updates: Partial<DeliveryZoneItem>, silent = false) => {
    commitAdminUpdate((prev) => ({
      ...prev,
      deliveryZones: prev.deliveryZones.map((z) => (z.id === id ? { ...z, ...updates } : z)),
    }));
    if (!silent) toast.success("Delivery zone updated");
  };

  const deleteDeliveryZone = (id: string) => {
    if (stateRef.current.deliveryZones.length <= 1) {
      toast.error("At least one delivery zone must remain active");
      return;
    }
    commitAdminUpdate((prev) => ({
      ...prev,
      deliveryZones: prev.deliveryZones.filter((z) => z.id !== id),
    }));
    toast.info("Delivery zone deleted");
  };

  const addCoupon = (coupon: CouponItem) => {
    const cleanCode = coupon.code.trim().toUpperCase();
    commitAdminUpdate((prev) => ({
      ...prev,
      coupons: [
        { ...coupon, code: cleanCode },
        ...prev.coupons.filter((c) => c.code !== cleanCode),
      ],
    }));
    toast.success(`Promo code ${cleanCode} saved`);
  };

  const toggleCoupon = (code: string) => {
    commitAdminUpdate((prev) => ({
      ...prev,
      coupons: prev.coupons.map((c) => (c.code === code ? { ...c, active: !c.active } : c)),
    }));
  };

  const deleteCoupon = (code: string) => {
    commitAdminUpdate((prev) => ({
      ...prev,
      coupons: prev.coupons.filter((c) => c.code !== code),
    }));
    toast.info(`Promo code ${code} deleted`);
  };

  // ORDERS & INQUIRIES (ATOMIC SERVER PERSISTENCE FOR CUSTOMER + ADMIN SYNC)
  const recordOrder = async (
    order: PlatformOrder
  ): Promise<{ ok: boolean; order?: PlatformOrder; error?: string }> => {
    const withUser: PlatformOrder = {
      ...order,
      userId: user?.id || order.userId,
    };

    try {
      const headers: HeadersInit = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch("/api/orders", {
        method: "POST",
        headers,
        body: JSON.stringify({ order: withUser }),
      });
      if (isJsonResponse(res)) {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return { ok: false, error: data.error || "Could not place order. Please try again." };
        }
        const savedOrder: PlatformOrder = data.order || withUser;
        setState((prev) => ({
          ...prev,
          orders: [savedOrder, ...prev.orders.filter((o) => o.orderId !== savedOrder.orderId)],
        }));
        broadcastSync("order-placed");
        await refreshStore();
        return { ok: true, order: savedOrder };
      }
    } catch {
      // fall through to static host fallback
    }

    // Static host (GitHub Pages) fallback
    const localStore = readStaticStore();
    const nextStore: StoreData = {
      ...localStore,
      orders: [withUser, ...localStore.orders.filter((o) => o.orderId !== withUser.orderId)],
    };
    writeStaticStore(nextStore);
    setState(nextStore);
    broadcastSync("order-placed");
    return { ok: true, order: withUser };
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    commitAdminUpdate((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.orderId === orderId ? { ...o, paymentStatus: status } : o)),
    }));
    toast.success(`Order ${orderId} updated to ${status}`);
  };

  const deleteOrder = (orderId: string) => {
    commitAdminUpdate((prev) => ({
      ...prev,
      orders: prev.orders.filter((o) => o.orderId !== orderId),
    }));
    toast.info(`Order ${orderId} removed`);
  };

  const addInquiry = async (inq: Omit<CustomerInquiry, "id" | "status" | "createdAt">) => {
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inquiry: inq }),
      });
      if (res.ok) {
        broadcastSync("inquiry-created");
      }
    } catch {
      // ignore offline
    }
  };

  const updateInquiryStatus = (id: string, status: CustomerInquiry["status"]) => {
    commitAdminUpdate((prev) => ({
      ...prev,
      inquiries: prev.inquiries.map((inq) => (inq.id === id ? { ...inq, status } : inq)),
    }));
    toast.success(`Inquiry marked as ${status}`);
  };

  const deleteInquiry = (id: string) => {
    commitAdminUpdate((prev) => ({
      ...prev,
      inquiries: prev.inquiries.filter((inq) => inq.id !== id),
    }));
    toast.info("Inquiry deleted");
  };

  const updateSiteSettings = (updates: Partial<SiteSettings>) => {
    commitAdminUpdate((prev) => ({
      ...prev,
      siteSettings: { ...prev.siteSettings, ...updates },
    }));
    toast.success("Store settings saved");
  };

  const resetPlatformToDefaults = async () => {
    if (!token || user?.role !== "admin") return;
    try {
      const res = await fetch("/api/admin/reset", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.store) {
          stateRef.current = data.store;
          setState(data.store);
        }
        broadcastSync("admin-reset");
        toast.success("Store restored to Hacienda's Farm defaults");
      }
    } catch {
      toast.error("Could not reset store");
    }
  };

  return (
    <StoreContext.Provider
      value={{
        ...state,
        categories: computedCategories,
        lastSyncedAt,
        isSyncing,
        refreshStore,
        addProduct,
        updateProduct,
        deleteProduct,
        toggleProductStock,
        addBanner,
        updateBanner,
        deleteBanner,
        toggleBannerActive,
        updateAnnouncement,
        updateHero,
        addCategory,
        updateCategory,
        deleteCategory,
        addDeliveryZone,
        updateDeliveryZone,
        deleteDeliveryZone,
        addCoupon,
        toggleCoupon,
        deleteCoupon,
        recordOrder,
        updateOrderStatus,
        deleteOrder,
        addInquiry,
        updateInquiryStatus,
        deleteInquiry,
        updateSiteSettings,
        resetPlatformToDefaults,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return ctx;
}
