"use client";

import { useState } from "react";
import Link from "next/link";
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft, CheckCircle } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useOrderStore } from "@/store/useOrderStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useRouter } from "next/navigation";

export default function CartPage() {
  const { items, remove, updateQty, clear, total } = useCartStore();
  const { placeOrder } = useOrderStore();
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [placed, setPlaced] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    if (!isAuthenticated) { router.push("/login"); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    placeOrder(items, total());
    clear();
    setPlaced(true);
    setLoading(false);
  };

  if (placed) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-6" style={{ background: "#0D0000" }}>
        <div className="animate-bounce">
          <CheckCircle size={72} color="#22C55E" strokeWidth={1.5} />
        </div>
        <h1 className="text-3xl font-black text-white text-center">Order Placed! 🎉</h1>
        <p style={{ color: "#7A5555", textAlign: "center" }}>
          Your food is being prepared with love. Track it live!
        </p>
        <Link
          href="/orders"
          className="px-8 py-3 rounded-2xl font-black text-base"
          style={{ background: "linear-gradient(135deg,#FFD700,#FF8C00)", color: "#1A0000" }}
        >
          Track My Order →
        </Link>
        <Link href="/" style={{ color: "#7A5555", fontSize: "0.85rem" }}>Continue Shopping</Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-6">
        <span className="text-7xl animate-float">🛒</span>
        <h1 className="text-2xl font-black text-white">Your cart is empty</h1>
        <p style={{ color: "#7A5555" }}>Add some delicious dishes first!</p>
        <Link
          href="/"
          className="px-6 py-3 rounded-2xl font-bold flex items-center gap-2"
          style={{ background: "linear-gradient(135deg,#FFD700,#FF8C00)", color: "#1A0000" }}
        >
          <ArrowLeft size={16} /> Browse Dishes
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 pb-32">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}>
          <ArrowLeft size={16} color="#ccc" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-white">Your Cart</h1>
          <p style={{ color: "#7A5555", fontSize: "0.8rem" }}>{items.length} item{items.length !== 1 ? "s" : ""}</p>
        </div>
      </div>

      {/* Items */}
      <div className="flex flex-col gap-3 mb-6">
        {items.map(({ dish, qty }) => (
          <div
            key={dish.id}
            className="rounded-2xl p-4 flex items-center gap-4"
            style={{ background: "#1A0A0A", border: "1px solid rgba(255,255,255,0.07)" }}
          >
            <span className="text-4xl flex-shrink-0">{dish.emoji}</span>

            <div className="flex-1 min-w-0">
              <p className="font-bold text-white truncate">{dish.name}</p>
              <p style={{ color: "#7A5555", fontSize: "0.75rem" }}>{dish.restaurant}</p>
              <p style={{ color: "#FFD700", fontWeight: 800, marginTop: "0.25rem" }}>
                ${(dish.price * qty).toFixed(2)}
              </p>
            </div>

            {/* Qty controls */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => updateQty(dish.id, qty - 1)}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#ccc" }}
              >
                <Minus size={14} />
              </button>
              <span className="text-white font-bold w-5 text-center">{qty}</span>
              <button
                onClick={() => updateQty(dish.id, qty + 1)}
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ background: "#FFD700", color: "#1A0000" }}
              >
                <Plus size={14} />
              </button>
            </div>

            <button
              onClick={() => remove(dish.id)}
              className="w-8 h-8 rounded-full flex items-center justify-center transition-colors hover:scale-110"
              style={{ background: "rgba(204,0,0,0.15)", color: "#CC0000" }}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* Order summary */}
      <div
        className="rounded-2xl p-5 mb-6"
        style={{ background: "#1A0A0A", border: "1px solid rgba(255,215,0,0.1)" }}
      >
        <h2 className="font-bold text-white mb-4">Order Summary</h2>
        {items.map(({ dish, qty }) => (
          <div key={dish.id} className="flex justify-between text-sm mb-2">
            <span style={{ color: "#9A6060" }}>{dish.name} × {qty}</span>
            <span style={{ color: "#ccc" }}>${(dish.price * qty).toFixed(2)}</span>
          </div>
        ))}
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", marginTop: "0.75rem", paddingTop: "0.75rem" }}>
          <div className="flex justify-between">
            <span style={{ color: "#7A5555" }}>Delivery fee</span>
            <span style={{ color: "#22C55E", fontWeight: 700 }}>FREE</span>
          </div>
          <div className="flex justify-between mt-2">
            <span className="font-black text-white text-lg">Total</span>
            <span className="font-black text-2xl" style={{ color: "#FFD700" }}>
              ${total().toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Checkout CTA */}
      <button
        id="checkout-btn"
        onClick={handleCheckout}
        disabled={loading}
        className="w-full py-4 rounded-2xl font-black text-base flex items-center justify-center gap-3 transition-all duration-200 hover:scale-[1.02] active:scale-[0.97] disabled:opacity-60"
        style={{
          background: "linear-gradient(135deg,#FFD700,#FF8C00)",
          color: "#1A0000",
          boxShadow: "0 0 30px rgba(255,215,0,0.35)",
          cursor: loading ? "not-allowed" : "pointer",
        }}
      >
        {loading ? (
          <>
            <span className="w-5 h-5 rounded-full border-2 border-t-transparent border-current animate-spin" />
            Placing Order…
          </>
        ) : (
          <>
            <ShoppingBag size={20} />
            Place Order · ${total().toFixed(2)}
          </>
        )}
      </button>

      {!isAuthenticated && (
        <p className="text-center text-xs mt-3" style={{ color: "#7A5555" }}>
          You&apos;ll be asked to sign in before checkout
        </p>
      )}
    </div>
  );
}
