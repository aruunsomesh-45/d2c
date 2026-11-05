"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { CartItem } from "@/types/shopify";

interface CartContextType {
  cart: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeFromCart: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;
  totalQuantity: number;
  subtotal: number;
  isCheckingOut: boolean;
  proceedToCheckout: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("juztmirrors_cart");
      if (stored) {
        setCart(JSON.parse(stored));
      }
    } catch (e) {
      console.warn("Failed to read cart from localStorage:", e);
    } finally {
      setHasLoaded(true);
    }
  }, []);

  // Save to localStorage when updated
  useEffect(() => {
    if (!hasLoaded) return;
    try {
      localStorage.setItem("juztmirrors_cart", JSON.stringify(cart));
    } catch (e) {
      console.warn("Failed to persist cart:", e);
    }
  }, [cart, hasLoaded]);

  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);

  const addToCart = (item: Omit<CartItem, "quantity">, quantity: number = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.variantId === item.variantId);
      if (existing) {
        return prev.map((i) =>
          i.variantId === item.variantId ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { ...item, quantity }];
    });
    setIsOpen(true);
  };

  const removeFromCart = (variantId: string) => {
    setCart((prev) => prev.filter((i) => i.variantId !== variantId));
  };

  const updateQuantity = (variantId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(variantId);
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.variantId === variantId ? { ...i, quantity } : i))
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const proceedToCheckout = async () => {
    if (cart.length === 0) return;
    setIsCheckingOut(true);

    try {
      // Call server route handler to securely create a Shopify cart
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((i) => ({
            merchandiseId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        // Fallback to direct Shopify cart link if store draft
        const storeDomain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN || "qwqrk9-d0.myshopify.com";
        const fallbackUrl = `https://${storeDomain}/cart/${cart
          .map((i) => {
            const rawId = i.variantId.split("/").pop();
            return `${rawId}:${i.quantity}`;
          })
          .join(",")}`;
        window.location.href = fallbackUrl;
      }
    } catch (err) {
      console.error("Checkout initiation error:", err);
      // Fallback
      const storeDomain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN || "qwqrk9-d0.myshopify.com";
      const fallbackUrl = `https://${storeDomain}/cart`;
      window.location.href = fallbackUrl;
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        isOpen,
        openCart,
        closeCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalQuantity,
        subtotal,
        isCheckingOut,
        proceedToCheckout,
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
