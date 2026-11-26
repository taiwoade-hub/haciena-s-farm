import React, { createContext, useContext, useEffect, useState } from "react";
import { CutOption, Product } from "../data/products";
import { DeliveryZoneItem, useStore } from "./StoreContext";
import { toast } from "sonner";

export type CartItem = {
  cartItemId: string;
  product: Product;
  quantity: number;
  selectedCut?: CutOption | null;
  specialNote?: string;
  unitPrice: number;
};

export type Coupon = {
  code: string;
  discountPercent: number;
  description: string;
};

type CartContextType = {
  cart: CartItem[];
  cartCount: number;
  subtotal: number;
  deliveryZone: DeliveryZoneItem;
  setDeliveryZoneId: (zoneId: string) => void;
  deliveryFee: number;
  isFreeShipping: boolean;
  remainingForFreeShipping: number;
  freeShippingProgress: number;
  appliedCoupon: Coupon | null;
  discountAmount: number;
  total: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addToCart: (
    product: Product,
    options?: {
      cutOption?: CutOption | null;
      quantity?: number;
      specialNote?: string;
    }
  ) => void;
  updateQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  savedIds: string[];
  isSaved: (productId: string) => boolean;
  toggleSaved: (product: Product) => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

const STORAGE_KEY = "haciendas_cart_v2";
const SAVED_STORAGE_KEY = "haciendas_saved_v2";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { products, deliveryZones, coupons, siteSettings, lastSyncedAt } = useStore();
  const freeShippingThreshold = siteSettings.freeShippingThreshold || 50000;

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.map((item: any) => {
          const freshProduct = products.find((p) => p.id === item.product.id) || item.product;
          return {
            ...item,
            product: freshProduct,
          };
        });
      }
    } catch {
      // fallback
    }
    return [];
  });

  // Keep cart products synced with live server catalog (only prune deleted items after initial server sync)
  useEffect(() => {
    setCart((current) =>
      current.flatMap((item) => {
        const found = products.find((p) => p.id === item.product.id);
        if (!found) {
          return lastSyncedAt ? [] : [item];
        }
        const cutExtra = item.selectedCut?.extraPrice || 0;
        const maxQty = found.stockCount > 0 ? Math.min(item.quantity, found.stockCount) : item.quantity;
        return [
          {
            ...item,
            product: found,
            quantity: maxQty,
            unitPrice: found.price + cutExtra,
          },
        ];
      })
    );
  }, [products, lastSyncedAt]);

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(SAVED_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [selectedZoneId, setSelectedZoneId] = useState<string>(() => deliveryZones[0]?.id || "lagos-mainland");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    if (appliedCoupon) {
      const stillActive = coupons.find((c) => c.code === appliedCoupon.code && c.active);
      if (!stillActive) {
        setAppliedCoupon(null);
      } else if (stillActive.discountPercent !== appliedCoupon.discountPercent) {
        setAppliedCoupon(stillActive);
      }
    }
  }, [coupons, appliedCoupon]);

  const deliveryZone =
    deliveryZones.find((z) => z.id === selectedZoneId) ||
    deliveryZones[0] || {
      id: "default",
      label: "Standard Delivery",
      price: 1500,
      time: "Same Day",
    };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // storage unavailable
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // storage unavailable
    }
  }, [savedIds]);

  const setDeliveryZoneId = (zoneId: string) => {
    setSelectedZoneId(zoneId);
  };

  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => setIsDrawerOpen(false);

  const addToCart = (
    product: Product,
    options?: {
      cutOption?: CutOption | null;
      quantity?: number;
      specialNote?: string;
    }
  ) => {
    if (!product.inStock || product.stockCount <= 0) {
      toast.error(`${product.name} is currently out of stock`);
      return;
    }
    const qty = options?.quantity && options.quantity > 0 ? options.quantity : 1;
    const cut = options?.cutOption ?? null;
    const note = options?.specialNote?.trim() || "";
    const cutExtra = cut?.extraPrice || 0;
    const unitPrice = product.price + cutExtra;
    const cartItemId = `${product.id}__${cut?.id || "whole"}__${note.slice(0, 15)}`;

    const existing = cart.find((item) => item.cartItemId === cartItemId);
    const totalRequested = (existing?.quantity || 0) + qty;
    if (totalRequested > product.stockCount) {
      toast.error(`Only ${product.stockCount} of ${product.name} available in stock`);
      return;
    }

    setCart((current) => {
      const existingIndex = current.findIndex((item) => item.cartItemId === cartItemId);
      if (existingIndex > -1) {
        const next = [...current];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: Math.min(product.stockCount, next[existingIndex].quantity + qty),
        };
        return next;
      }
      return [
        ...current,
        {
          cartItemId,
          product,
          quantity: Math.min(product.stockCount, qty),
          selectedCut: cut,
          specialNote: note,
          unitPrice,
        },
      ];
    });

    toast.success(`${product.name} added to basket`, {
      description: cut ? `Cut: ${cut.label} · Qty: ${qty}` : `Quantity: ${qty} item(s)`,
    });
  };

  const updateQuantity = (cartItemId: string, delta: number) => {
    setCart((current) =>
      current.flatMap((item) => {
        if (item.cartItemId !== cartItemId) return [item];
        const newQty = item.quantity + delta;
        if (newQty <= 0) {
          toast.info(`${item.product.name} removed from basket`);
          return [];
        }
        if (delta > 0 && item.product.stockCount > 0 && newQty > item.product.stockCount) {
          toast.error(`Only ${item.product.stockCount} of ${item.product.name} available`);
          return [item];
        }
        return [{ ...item, quantity: newQty }];
      })
    );
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((current) => {
      const found = current.find((item) => item.cartItemId === cartItemId);
      if (found) {
        toast.info(`${found.product.name} removed`);
      }
      return current.filter((item) => item.cartItemId !== cartItemId);
    });
  };

  const clearCart = () => {
    setCart([]);
  };

  const applyCoupon = (rawCode: string) => {
    const clean = rawCode.trim().toUpperCase();
    if (!clean) {
      return { success: false, message: "Please enter a valid promo code" };
    }
    const found = coupons.find((c) => c.code === clean && c.active);
    if (found) {
      setAppliedCoupon(found);
      toast.success(`Promo ${found.code} applied (${found.discountPercent}% off)`);
      return {
        success: true,
        message: `Applied ${found.code}: ${found.discountPercent}% discount!`,
      };
    }
    return { success: false, message: "Invalid or expired promo code" };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  const isSaved = (productId: string) => savedIds.includes(productId);

  const toggleSaved = (product: Product) => {
    setSavedIds((prev) => {
      const exists = prev.includes(product.id);
      if (exists) {
        toast.info(`Removed ${product.name} from saved items`);
        return prev.filter((id) => id !== product.id);
      } else {
        toast.success(`Saved ${product.name} for later`);
        return [...prev, product.id];
      }
    });
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const isFreeShipping = subtotal >= freeShippingThreshold;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const freeShippingProgress = Math.min(100, (subtotal / freeShippingThreshold) * 100);
  const deliveryFee = cart.length === 0 ? 0 : isFreeShipping ? 0 : deliveryZone.price;
  const discountAmount = appliedCoupon ? Math.round((subtotal * appliedCoupon.discountPercent) / 100) : 0;
  const total = Math.max(0, subtotal + deliveryFee - discountAmount);

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        subtotal,
        deliveryZone,
        setDeliveryZoneId,
        deliveryFee,
        isFreeShipping,
        remainingForFreeShipping,
        freeShippingProgress,
        appliedCoupon,
        discountAmount,
        total,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        savedIds,
        isSaved,
        toggleSaved,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
