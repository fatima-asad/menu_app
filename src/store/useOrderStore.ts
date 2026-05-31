"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "./useCartStore";

export type OrderStatus = "placed" | "preparing" | "on_the_way" | "delivered";

export type Order = {
  id: string;
  items: CartItem[];
  total: number;
  placedAt: string;
  status: OrderStatus;
  estimatedMinutes: number;
};

type OrderState = {
  orders: Order[];
  placeOrder: (items: CartItem[], total: number) => Order;
  advanceStatus: (id: string) => void;
};

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: [],

      placeOrder: (items, total) => {
        const order: Order = {
          id: crypto.randomUUID(),
          items,
          total,
          placedAt: new Date().toISOString(),
          status: "placed",
          estimatedMinutes: 20 + Math.floor(Math.random() * 20),
        };
        set((state) => ({ orders: [order, ...state.orders] }));

        // Auto-advance status
        setTimeout(() => get().advanceStatus(order.id), 8000);
        setTimeout(() => get().advanceStatus(order.id), 18000);
        setTimeout(() => get().advanceStatus(order.id), 35000);

        return order;
      },

      advanceStatus: (id) => {
        const order = get().orders.find((o) => o.id === id);
        if (!order || order.status === "delivered") return;
        const next: Record<OrderStatus, OrderStatus> = {
          placed: "preparing",
          preparing: "on_the_way",
          on_the_way: "delivered",
          delivered: "delivered",
        };
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === id ? { ...o, status: next[o.status] } : o
          ),
        }));
      },
    }),
    { name: "menuverse_orders" }
  )
);
