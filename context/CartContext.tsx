"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import toast from "react-hot-toast";

import { useAuth } from "./AuthContext";
import { authFetch } from "../lib/api";

export type CartItem = {
  productId: string;
  name: string;
  image: string;
  unit: string;
  price: number;
  discountPrice: number | null;
  stock: number;
  storeId: string;
  storeName: string;
  quantity: number;
};

export type CartSummary = {
  totalQuantity: number;
  subtotal: number;
  discount: number;
  total: number;
  deliveryCharge: number;
  payableTotal: number;
};

export type Cart = {
  items: CartItem[];
  summary: CartSummary;
};

export type AddToCartResult = "ok" | "conflict" | "error";

type CartContextValue = {
  cart: Cart;
  loading: boolean;
  cartCount: number;
  refreshCart: () => Promise<void>;
  addToCart: (productId: string, quantity: number) => Promise<AddToCartResult>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  clearAndAdd: (productId: string, quantity: number) => Promise<AddToCartResult>;
};

const EMPTY_CART: Cart = {
  items: [],
  summary: {
    totalQuantity: 0,
    subtotal: 0,
    discount: 0,
    total: 0,
    deliveryCharge: 0,
    payableTotal: 0,
  },
};

const CartContext = createContext<CartContextValue | null>(null);

async function responseMessage(response: Response, fallback: string): Promise<string> {
  const data = (await response.json().catch(() => ({}))) as { message?: string };
  return data.message ?? fallback;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const isCustomer = user?.role === "customer";
  const [cartState, setCartState] = useState<Cart>(EMPTY_CART);
  const [loadingState, setLoadingState] = useState(true);

  const cart = isCustomer ? cartState : EMPTY_CART;
  const loading = isCustomer ? loadingState : false;

  const refreshCart = useCallback(async (): Promise<void> => {
    if (!isCustomer) {
      return;
    }

    try {
      const response = await authFetch("/api/cart");
      if (!response.ok) {
        throw new Error("Failed to load cart");
      }
      const data = (await response.json()) as {
        success: boolean;
        items: CartItem[];
        summary: CartSummary;
      };
      setCartState({ items: data.items, summary: data.summary });
    } catch {
      setCartState(EMPTY_CART);
    } finally {
      setLoadingState(false);
    }
  }, [isCustomer]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCart() {
      try {
        const response = await authFetch("/api/cart", { signal: controller.signal });
        if (!response.ok) {
          throw new Error("Failed to load cart");
        }
        const data = (await response.json()) as {
          success: boolean;
          items: CartItem[];
          summary: CartSummary;
        };
        if (!controller.signal.aborted) {
          setCartState({ items: data.items, summary: data.summary });
        }
      } catch {
        if (!controller.signal.aborted) {
          setCartState(EMPTY_CART);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingState(false);
        }
      }
    }

    if (isCustomer) {
      void loadCart();
    }
    return () => controller.abort();
  }, [isCustomer]);

  const addToCart = useCallback(
    async (productId: string, quantity: number): Promise<AddToCartResult> => {
      try {
        const response = await authFetch("/api/cart/items", {
          method: "POST",
          body: JSON.stringify({ productId, quantity }),
        });

        if (response.status === 409) {
          const data = (await response.json().catch(() => ({}))) as {
            code?: string;
            message?: string;
          };
          if (data.code === "DIFFERENT_STORE") {
            return "conflict";
          }
          toast.error(data.message ?? "Failed to add item to cart");
          return "error";
        }

        if (!response.ok) {
          toast.error(await responseMessage(response, "Failed to add item to cart"));
          return "error";
        }

        await refreshCart();
        return "ok";
      } catch {
        toast.error("Failed to add item to cart");
        return "error";
      }
    },
    [refreshCart],
  );

  const updateQuantity = useCallback(
    async (productId: string, quantity: number): Promise<void> => {
      try {
        const response = await authFetch(`/api/cart/items/${productId}`, {
          method: "PATCH",
          body: JSON.stringify({ quantity }),
        });
        if (!response.ok) {
          toast.error(await responseMessage(response, "Failed to update cart"));
          return;
        }
        await refreshCart();
      } catch {
        toast.error("Failed to update cart");
      }
    },
    [refreshCart],
  );

  const removeItem = useCallback(
    async (productId: string): Promise<void> => {
      try {
        const response = await authFetch(`/api/cart/items/${productId}`, {
          method: "DELETE",
        });
        if (!response.ok) {
          toast.error(await responseMessage(response, "Failed to remove item"));
          return;
        }
        await refreshCart();
      } catch {
        toast.error("Failed to remove item");
      }
    },
    [refreshCart],
  );

  const clearCart = useCallback(async (): Promise<void> => {
    try {
      const response = await authFetch("/api/cart", { method: "DELETE" });
      if (!response.ok) {
        toast.error(await responseMessage(response, "Failed to clear cart"));
        return;
      }
      await refreshCart();
    } catch {
      toast.error("Failed to clear cart");
    }
  }, [refreshCart]);

  const clearAndAdd = useCallback(
    async (productId: string, quantity: number): Promise<AddToCartResult> => {
      try {
        const response = await authFetch("/api/cart", { method: "DELETE" });
        if (!response.ok) {
          toast.error(await responseMessage(response, "Failed to clear cart"));
          return "error";
        }
        return await addToCart(productId, quantity);
      } catch {
        toast.error("Failed to clear cart");
        return "error";
      }
    },
    [addToCart],
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        cartCount: cart.summary.totalQuantity,
        refreshCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        clearAndAdd,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
