import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { readStore, writeStore } from "@/services/storage";
import { getSettingsSync } from "@/services/api";
import type { CartItem, Product } from "@/types";

const CART_KEY = "cart";

interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  shipping: number;
  total: number;
  freeShippingThreshold: number;
  addItem: (product: Product, quantity?: number, variants?: Record<string, string>) => void;
  removeItem: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  clear: () => void;
  itemKey: (item: CartItem) => string;
}

const CartContext = createContext<CartContextValue | null>(null);

const keyOf = (item: CartItem) =>
  `${item.productId}::${Object.entries(item.variants ?? {})
    .map(([k, v]) => `${k}=${v}`)
    .sort()
    .join("|")}`;

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setItems(readStore<CartItem[]>(CART_KEY, []));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) writeStore(CART_KEY, items);
  }, [items, hydrated]);

  const addItem = useCallback(
    (product: Product, quantity = 1, variants?: Record<string, string>) => {
      setItems((prev) => {
        const candidate: CartItem = {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          image: product.images[0] ?? "",
          price: product.price,
          quantity,
          stock: product.stock,
          variants,
        };
        const key = keyOf(candidate);
        const existing = prev.find((i) => keyOf(i) === key);
        if (existing) {
          return prev.map((i) =>
            keyOf(i) === key
              ? { ...i, quantity: Math.min(i.quantity + quantity, Math.max(1, product.stock)) }
              : i,
          );
        }
        return [...prev, candidate];
      });
    },
    [],
  );

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => keyOf(i) !== key));
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    setItems((prev) =>
      prev.map((i) =>
        keyOf(i) === key ? { ...i, quantity: Math.max(1, Math.min(quantity, Math.max(1, i.stock))) } : i,
      ),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const settings = getSettingsSync();
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const shipping =
      items.length === 0 || subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingFlatRate;
    return {
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal,
      shipping,
      total: subtotal + shipping,
      freeShippingThreshold: settings.freeShippingThreshold,
      addItem,
      removeItem,
      setQuantity,
      clear,
      itemKey: keyOf,
    };
  }, [items, addItem, removeItem, setQuantity, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
