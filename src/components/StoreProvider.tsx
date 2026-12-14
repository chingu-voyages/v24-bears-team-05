"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { AuthUser } from "@/lib/auth";
import type {
  BagSize,
  GrindOption,
  ProductWithStats,
  PurchaseType,
} from "@/lib/coffee-constants";
import {
  DEMO_GUEST_EMAIL,
  DEMO_GUEST_NAME,
  FREE_SHIPPING_THRESHOLD_CENTS,
} from "@/lib/coffee-constants";
import type { CartSummary, OrderWithItems } from "@/lib/queries";

interface ToastMessage {
  id: number;
  text: string;
  tone: "default" | "success" | "error";
}

interface AddToCartInput {
  productId?: number;
  productSlug?: string;
  size?: BagSize;
  grind?: GrindOption;
  purchaseType?: PurchaseType;
  cadenceWeeks?: number | null;
  quantity?: number;
  openDrawer?: boolean;
}

interface UpdateCartInput {
  quantity?: number;
  size?: BagSize;
  grind?: GrindOption;
  purchaseType?: PurchaseType;
  cadenceWeeks?: number | null;
}

interface StoreContextValue {
  cart: CartSummary;
  cartLoading: boolean;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  refreshCart: () => Promise<void>;
  addToCart: (input: AddToCartInput) => Promise<boolean>;
  updateCartItem: (id: number, patch: UpdateCartInput) => Promise<void>;
  removeCartItem: (id: number) => Promise<void>;
  reorderFromOrderNumber: (orderNumber: string) => Promise<boolean>;
  setCartDirect: (cart: CartSummary) => void;

  user: AuthUser | null;
  guest: { name: string; email: string };
  authLoading: boolean;
  isAuthOpen: boolean;
  openAuth: () => void;
  closeAuth: () => void;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signup: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;

  isQuizOpen: boolean;
  openQuiz: () => void;
  closeQuiz: () => void;
  catalogProducts: ProductWithStats[];

  lastPlacedOrder: OrderWithItems | null;
  setLastPlacedOrder: (order: OrderWithItems | null) => void;

  notify: (text: string, tone?: "default" | "success" | "error") => void;
}

const EMPTY_CART: CartSummary = {
  items: [],
  itemCount: 0,
  rawSubtotalCents: 0,
  discountCents: 0,
  subtotalCents: 0,
  shippingCents: 0,
  totalCents: 0,
  freeShippingThresholdCents: FREE_SHIPPING_THRESHOLD_CENTS,
  freeShippingRemainingCents: FREE_SHIPPING_THRESHOLD_CENTS,
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({
  children,
  initialProducts,
}: {
  children: React.ReactNode;
  initialProducts: ProductWithStats[];
}) {
  const [cart, setCart] = useState<CartSummary>(EMPTY_CART);
  const [cartLoading, setCartLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [guest, setGuest] = useState({
    name: DEMO_GUEST_NAME,
    email: DEMO_GUEST_EMAIL,
  });
  const [authLoading, setAuthLoading] = useState(true);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const [catalogProducts, setCatalogProducts] =
    useState<ProductWithStats[]>(initialProducts);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<OrderWithItems | null>(
    null
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback(
    (text: string, tone: "default" | "success" | "error" = "default") => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.cart) setCart(data.cart);
      }
    } catch {
      // ignore transient client errors
    } finally {
      setCartLoading(false);
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
        if (data.guest) {
          setGuest({ name: data.guest.name, email: data.guest.email });
        }
      }
    } catch {
      // ignore
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAuth();
    void refreshCart();
    if (initialProducts.length === 0) {
      fetch("/api/products")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.products) setCatalogProducts(d.products);
        })
        .catch(() => {});
    }
  }, [refreshAuth, refreshCart, initialProducts.length]);

  const addToCart = useCallback(
    async (input: AddToCartInput): Promise<boolean> => {
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: input.productId,
            productSlug: input.productSlug,
            size: input.size || "10oz",
            grind: input.grind || "Whole Bean",
            purchaseType: input.purchaseType || "one_time",
            cadenceWeeks:
              input.purchaseType === "subscription"
                ? input.cadenceWeeks || 2
                : null,
            quantity: input.quantity || 1,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          notify(data.error || "Could not add coffee to bag", "error");
          return false;
        }
        setCart(data.cart);
        setLastPlacedOrder(null);
        if (input.openDrawer !== false) {
          setIsCartOpen(true);
        }
        notify("Added fresh roast to your bag", "success");
        return true;
      } catch {
        notify("Network issue while updating bag", "error");
        return false;
      }
    },
    [notify]
  );

  const updateCartItem = useCallback(
    async (id: number, patch: UpdateCartInput) => {
      try {
        const res = await fetch(`/api/cart/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        if (res.ok) {
          const data = await res.json();
          setCart(data.cart);
        }
      } catch {
        notify("Failed to update bag item", "error");
      }
    },
    [notify]
  );

  const removeCartItem = useCallback(
    async (id: number) => {
      try {
        const res = await fetch(`/api/cart/${id}`, { method: "DELETE" });
        if (res.ok) {
          const data = await res.json();
          setCart(data.cart);
          notify("Removed item from bag");
        }
      } catch {
        notify("Failed to remove bag item", "error");
      }
    },
    [notify]
  );

  const reorderFromOrderNumber = useCallback(
    async (orderNumber: string): Promise<boolean> => {
      try {
        const res = await fetch(
          `/api/orders/${encodeURIComponent(orderNumber)}/reorder`,
          { method: "POST" }
        );
        const data = await res.json();
        if (!res.ok) {
          notify(data.error || "Could not reorder", "error");
          return false;
        }
        setCart(data.cart);
        setLastPlacedOrder(null);
        setIsCartOpen(true);
        notify(`Loaded items from ${orderNumber} into your bag`, "success");
        return true;
      } catch {
        notify("Network issue while reordering", "error");
        return false;
      }
    },
    [notify]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || "Sign in failed" };
        }
        setUser(data.user);
        setIsAuthOpen(false);
        await refreshCart();
        notify(`Welcome back, ${data.user.name}`, "success");
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error during sign in" };
      }
    },
    [notify, refreshCart]
  );

  const signup = useCallback(
    async (name: string, email: string, password: string) => {
      try {
        const res = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || "Sign up failed" };
        }
        setUser(data.user);
        setIsAuthOpen(false);
        await refreshCart();
        notify(`Roaster account created for ${data.user.name}`, "success");
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error during sign up" };
      }
    },
    [notify, refreshCart]
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      setIsAuthOpen(false);
      await refreshCart();
      notify("Switched back to Guest Roaster Pass");
    } catch {
      notify("Could not sign out", "error");
    }
  }, [notify, refreshCart]);

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartLoading,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        refreshCart,
        addToCart,
        updateCartItem,
        removeCartItem,
        reorderFromOrderNumber,
        setCartDirect: setCart,
        user,
        guest,
        authLoading,
        isAuthOpen,
        openAuth: () => setIsAuthOpen(true),
        closeAuth: () => setIsAuthOpen(false),
        login,
        signup,
        logout,
        isQuizOpen,
        openQuiz: () => setIsQuizOpen(true),
        closeQuiz: () => setIsQuizOpen(false),
        catalogProducts,
        lastPlacedOrder,
        setLastPlacedOrder,
        notify,
      }}
    >
      {children}

      {/* Floating Editorial Toast Stack */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-5 right-5 z-[70] flex flex-col gap-2 max-w-[calc(100vw-2.5rem)]"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-xl border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-sm transition-all ${
              t.tone === "error"
                ? "border-red-300 bg-red-950 text-red-50"
                : t.tone === "success"
                ? "border-[#3E5C49] bg-[#1C1512] text-[#FAF6F0]"
                : "border-[#E5DACD] bg-[#1C1512] text-[#FAF6F0]"
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within StoreProvider");
  }
  return ctx;
}
