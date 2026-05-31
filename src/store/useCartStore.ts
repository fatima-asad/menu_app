"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Dish } from "@/data/dishes";

export type CartItem = {
  dish: Dish;
  qty: number;
};

type CartState = {
  items: CartItem[];
  add: (dish: Dish) => void;
  remove: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clear: () => void;
  total: () => number;
  count: () => number;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      add: (dish) =>
        set((state) => {
          const existing = state.items.find((i) => i.dish.id === dish.id);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.dish.id === dish.id ? { ...i, qty: i.qty + 1 } : i
              ),
            };
          }
          return { items: [...state.items, { dish, qty: 1 }] };
        }),

      remove: (id) =>
        set((state) => ({ items: state.items.filter((i) => i.dish.id !== id) })),

      updateQty: (id, qty) =>
        set((state) => ({
          items:
            qty <= 0
              ? state.items.filter((i) => i.dish.id !== id)
              : state.items.map((i) => (i.dish.id === id ? { ...i, qty } : i)),
        })),

      clear: () => set({ items: [] }),

      total: () =>
        get().items.reduce((sum, i) => sum + i.dish.price * i.qty, 0),

      count: () => get().items.reduce((sum, i) => sum + i.qty, 0),
    }),
    { name: "menuverse_cart" }
  )
);
