"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "@/lib/auth";
import toast from "react-hot-toast";
export type CartProduct = {
  id: string;
  name: string;
  image: string;
  unit: string;
  price: number;
  discountPrice?: number | null;
  stock: number;
  store: { id: string; name: string };
};
export type CartItem = {
  product: CartProduct;
  quantity: number;
  lineTotal: number;
};
export type CartData = {
  items: CartItem[];
  totalQuantity: number;
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  total: number;
  freeDeliveryRemaining: number;
};
type CartValue = {
  cart: CartData;
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
  add: (id: string, quantity?: number) => Promise<boolean>;
  setQuantity: (id: string, quantity: number) => Promise<void>;
  remove: (id: string) => Promise<void>;
};
const emptyCart: CartData = {
  items: [],
  totalQuantity: 0,
  subtotal: 0,
  discount: 0,
  deliveryCharge: 0,
  total: 0,
  freeDeliveryRemaining: 1500,
};
const CartContext = createContext<CartValue>({
  cart: emptyCart,
  loading: true,
  error: "",
  refresh: async () => {},
  add: async () => false,
  setQuantity: async () => {},
  remove: async () => {},
});
type Envelope = {
  success: boolean;
  message?: string;
  data?: { cart?: CartData };
};
async function request(path: string, init?: RequestInit) {
  const response = await fetch(`/api/cart${path}`, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const body = (await response.json()) as Envelope;
  if (!response.ok) throw new Error(body.message || "Cart request failed");
  return body.data?.cart ?? emptyCart;
}
export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [cart, setCart] = useState(emptyCart),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const refresh = useCallback(async () => {
    if (!user || user.role !== "customer") {
      setCart(emptyCart);
      setError("");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      setCart(await request(""));
    } catch (e) {
      const message = e instanceof Error ? e.message : "Could not load cart";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [user]);
  useEffect(() => {
    if (!authLoading) void refresh();
  }, [authLoading, refresh]);
  const add = useCallback(
    async (id: string, quantity = 1) => {
      if (!user) {
        return false;
      }
      try {
        setCart(
          await request("/items", {
            method: "POST",
            body: JSON.stringify({ productId: id, quantity }),
          }),
        );
        toast.success("Added to Cart");
        return true;
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Could not add item");
        return false;
      }
    },
    [user],
  );
  const setQuantity = useCallback(
    async (id: string, quantity: number) => {
      try {
        setCart(
          await request(`/items/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ quantity }),
          }),
        );
      } catch (e) {
        toast.error(
          e instanceof Error ? e.message : "Could not update quantity",
        );
        await refresh();
      }
    },
    [refresh],
  );
  const remove = useCallback(async (id: string) => {
    try {
      setCart(await request(`/items/${id}`, { method: "DELETE" }));
      toast.success("Item removed from Cart");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not remove item");
    }
  }, []);
  const value = useMemo(
    () => ({ cart, loading, error, refresh, add, setQuantity, remove }),
    [cart, loading, error, refresh, add, setQuantity, remove],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export const useCart = () => useContext(CartContext);
