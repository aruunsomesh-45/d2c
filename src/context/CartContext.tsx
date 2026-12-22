"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { CartItem } from "@/types/shopify";

interface CartContextType {
  cart: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (item: Omit<CartItem, "quantity">, quantity?: number, checkout?: boolean) => void;
  removeFromCart: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;
  totalQuantity: number;
  subtotal: number;
  isCheckingOut: boolean;
  checkoutError: string | null;
  proceedToCheckout: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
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
      if (isCheckingOut && cart.length) window.location.assign("/checkout");
    } catch (e) {
      if (isCheckingOut) {
        setIsCheckingOut(false);
        setCheckoutError("Please allow browser storage so we can save your cart before checkout.");
        setIsOpen(true);
      }
      console.warn("Failed to persist cart:", e);
    }
  }, [cart, hasLoaded, isCheckingOut]);

  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);

  const addToCart = (item: Omit<CartItem, "quantity">, quantity: number = 1, checkout = false) => {
    const targetKey = item.lineKey || item.variantId;
    setCart((prev) => {
      const existing = prev.find((i) => (i.lineKey || i.variantId) === targetKey);
      if (existing) {
        return prev.map((i) =>
          (i.lineKey || i.variantId) === targetKey ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { ...item, lineKey: targetKey, quantity }];
    });
    setCheckoutError(null);
    setIsCheckingOut(checkout);
    setIsOpen(!checkout);
  };

  const removeFromCart = (lineKeyOrVariantId: string) => {
    setCart((prev) => prev.filter((i) => (i.lineKey || i.variantId) !== lineKeyOrVariantId && i.variantId !== lineKeyOrVariantId));
  };

  const updateQuantity = (lineKeyOrVariantId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(lineKeyOrVariantId);
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        (i.lineKey || i.variantId) === lineKeyOrVariantId || (!i.lineKey && i.variantId === lineKeyOrVariantId)
          ? { ...i, quantity }
          : i
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Checkout is our own page (/checkout), styled to the site. Payment goes through Razorpay on that page.
  const proceedToCheckout = async () => {
    if (cart.length === 0) return;
    setIsOpen(false);
    window.location.href = "/checkout";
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
        checkoutError,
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
