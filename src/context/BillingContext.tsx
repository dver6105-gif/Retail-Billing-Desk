// src/context/BillingContext.tsx
'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';

export interface Product {
  id: string;
  sku: string;
  name: string;
  price: number;
  stock: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

interface BillingContextType {
  products: Product[];
  cart: CartItem[];
  addToCart: (sku: string) => void;
  updateQuantity: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  checkout: () => Promise<boolean>;
}

const INITIAL_PRODUCTS: Product[] = [
  { id: '1', sku: '1001', name: 'Premium Organic Coffee Beans 1kg', price: 850.00, stock: 15 },
  { id: '2', sku: '1002', name: 'Stainless Steel Travel Mug', price: 1200.00, stock: 8 },
  { id: '3', sku: '1003', name: 'Eco-Friendly Bamboo Straws (Pack of 10)', price: 250.00, stock: 45 },
  { id: '4', sku: '1004', name: 'Dark Chocolate Almond Bar 100g', price: 180.00, stock: 3 },
  { id: '5', sku: '1005', name: 'Artisanal Whole Wheat Bread 400g', price: 95.00, stock: 20 },
];

const BillingContext = createContext<BillingContextType | undefined>(undefined);

export function BillingProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);

  const addToCart = (sku: string) => {
    const product = products.find((p) => p.sku === sku || p.name.toLowerCase().includes(sku.toLowerCase()));
    if (!product) return;

    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prevCart; // Prevent exceeding stock
        return prevCart.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, qty: number) => {
    const product = products.find((p) => p.id === id);
    if (!product || qty < 1 || qty > product.stock) return;
    setCart((prev) => prev.map((item) => (item.product.id === id ? { ...item, quantity: qty } : item)));
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== id));
  };

  const clearCart = () => setCart([]);

  const checkout = async () => {
    if (cart.length === 0) return false;

    // Simulate "Atomic Update" check against Postgres DB
    let stockValid = true;
    cart.forEach((item) => {
      const freshProd = products.find((p) => p.id === item.product.id);
      if (!freshProd || freshProd.stock < item.quantity) stockValid = false;
    });

    if (!stockValid) return false;

    // Update DB state
    setProducts((prevProducts) =>
      prevProducts.map((p) => {
        const cartItem = cart.find((item) => item.product.id === p.id);
        return cartItem ? { ...p, stock: p.stock - cartItem.quantity } : p;
      })
    );
    return true;
  };

  return (
    <BillingContext.Provider value={{ products, cart, addToCart, updateQuantity, removeFromCart, clearCart, checkout }}>
      {children}
    </BillingContext.Provider>
  );
}

export const useBilling = () => {
  const context = useContext(BillingContext);
  if (!context) throw new Error('useBilling must be used within a BillingProvider');
  return context;
};