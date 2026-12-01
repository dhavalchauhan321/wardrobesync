import { createContext, useCallback, useContext, useEffect, useState } from "react";
import * as api from "../utils/api.js";
import { useAuth } from "./AuthContext.jsx";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { session } = useAuth();
  const [cart, setCart] = useState({ items: [], subtotal: 0, shipping: 0, total: 0, count: 0 });
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!session) {
      setCart({ items: [], subtotal: 0, shipping: 0, total: 0, count: 0 });
      return;
    }

    setLoading(true);
    try {
      setCart(await api.getCart());
    } catch {
      // logged in but cart failed to load — leave the last known state
    } finally {
      setLoading(false);
    }
  }, [session]);

  // reload whenever login state changes (login, logout, refresh)
  useEffect(() => {
    refresh();
  }, [refresh]);

  async function addItem(productId, quantity = 1, size = "") {
    const updated = await api.addToCart(productId, quantity, size);
    setCart(updated);
    return updated;
  }

  async function updateItem(productId, quantity, size = "") {
    const updated = await api.updateCartItem(productId, quantity, size);
    setCart(updated);
    return updated;
  }

  async function removeItem(productId, size = "") {
    const updated = await api.removeCartItem(productId, size);
    setCart(updated);
    return updated;
  }

  async function clear() {
    const updated = await api.clearCart();
    setCart(updated);
    return updated;
  }

  return (
    <CartContext.Provider
      value={{ cart, loading, refresh, addItem, updateItem, removeItem, clear }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
