"use client";

import Link from "next/link";
import { ArrowLeft, Package, Clock, CheckCircle, Truck } from "lucide-react";
import { useOrderStore, type OrderStatus } from "@/store/useOrderStore";
import { useAuthStore } from "@/store/useAuthStore";

const STATUS_STEPS: { key: OrderStatus; label: string; icon: React.ReactNode; color: string }[] = [
  { key: "placed",      label: "Order Placed",    icon: <Package size={16} />,      color: "#FFD700" },
  { key: "preparing",   label: "Preparing",        icon: <Clock size={16} />,         color: "#FF8C00" },
  { key: "on_the_way",  label: "On The Way",       icon: <Truck size={16} />,         color: "#3B82F6" },
  { key: "delivered",   label: "Delivered!",       icon: <CheckCircle size={16} />,   color: "#22C55E" },
];

function statusIndex(s: OrderStatus) {
  return STATUS_STEPS.findIndex((x) => x.key === s);
}

function timeAgo(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

export default function OrdersPage() {
  const { orders } = useOrderStore();
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-6">
        <span className="text-7xl animate-float">🔒</span>
        <h1 className="text-2xl font-black text-white">Sign in to see orders</h1>
        <Link href="/login" className="px-6 py-3 rounded-2xl font-bold" style={{ background: "linear-gradient(135deg,#FFD700,#FF8C00)", color: "#1A0000" }}>
          Sign In →
        </Link>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-6">
        <span className="text-7xl animate-float">📦</span>
        <h1 className="text-2xl font-black text-white">No orders yet</h1>
        <p style={{ color: "#7A5555" }}>Your order history will appear here</p>
        <Link href="/" className="px-6 py-3 rounded-2xl font-bold" style={{ background: "linear-gradient(135deg,#FFD700,#FF8C00)", color: "#1A0000" }}>
          Browse Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 pb-32">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}>
          <ArrowLeft size={16} color="#ccc" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-white">My Orders</h1>
          <p style={{ color: "#7A5555", fontSize: "0.8rem" }}>{orders.length} order{orders.length !== 1 ? "s" : ""}</p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {orders.map((order) => {
          const stepIdx = statusIndex(order.status);
          const currentStep = STATUS_STEPS[stepIdx];

          return (
            <div
              key={order.id}
              className="rounded-2xl p-5"
              style={{ background: "#1A0A0A", border: "1px solid rgba(255,255,255,0.07)" }}
            >
              {/* Order header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-black text-white">
                    Order #{order.id.slice(0, 8).toUpperCase()}
                  </p>
                  <p style={{ color: "#7A5555", fontSize: "0.75rem" }}>{timeAgo(order.placedAt)}</p>
                </div>
                <div
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold"
                  style={{ background: `${currentStep.color}20`, color: currentStep.color, border: `1px solid ${currentStep.color}40` }}
                >
                  {currentStep.icon}
                  {currentStep.label}
                </div>
              </div>

              {/* Progress bar */}
              <div className="flex items-center gap-1 mb-4">
                {STATUS_STEPS.map((step, i) => (
                  <div key={step.key} className="flex items-center gap-1 flex-1">
                    <div
                      className="flex-1 h-1.5 rounded-full transition-all duration-700"
                      style={{
                        background: i <= stepIdx ? step.color : "rgba(255,255,255,0.08)",
                      }}
                    />
                    {i === STATUS_STEPS.length - 1 && null}
                  </div>
                ))}
              </div>

              {/* Steps */}
              <div className="flex justify-between mb-4">
                {STATUS_STEPS.map((step, i) => (
                  <div key={step.key} className="flex flex-col items-center gap-1" style={{ flex: 1 }}>
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs transition-all duration-500"
                      style={{
                        background: i <= stepIdx ? step.color : "rgba(255,255,255,0.08)",
                        color: i <= stepIdx ? "#1A0000" : "#555",
                      }}
                    >
                      {step.icon}
                    </div>
                    <span style={{ color: i <= stepIdx ? step.color : "#555", fontSize: "0.6rem", fontWeight: 700, textAlign: "center" }}>
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Items */}
              <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "0.75rem" }}>
                <div className="flex flex-wrap gap-2 mb-3">
                  {order.items.map(({ dish, qty }) => (
                    <span
                      key={dish.id}
                      className="text-sm px-2 py-1 rounded-lg"
                      style={{ background: "rgba(255,255,255,0.04)", color: "#9A6060" }}
                    >
                      {dish.emoji} {dish.name} ×{qty}
                    </span>
                  ))}
                </div>
                <div className="flex justify-between items-center">
                  <span style={{ color: "#7A5555", fontSize: "0.8rem" }}>
                    {order.status !== "delivered" ? `~${order.estimatedMinutes} min` : "Delivered ✅"}
                  </span>
                  <span className="font-black" style={{ color: "#FFD700" }}>
                    ${order.total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
