"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, Settings, ShoppingBag, BarChart2,
  LogOut, ChevronRight, Award, Heart, Utensils
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useOrderStore } from "@/store/useOrderStore";
import { useFoodLogStore } from "@/store/useFoodLogStore";
import { useRouter } from "next/navigation";

const CATEGORY_OPTIONS = ["spicy", "sweet", "fastfood", "healthy"];
const CATEGORY_EMOJIS: Record<string, string> = {
  spicy: "🌶️", sweet: "🍰", fastfood: "🍔", healthy: "🥗",
};

export default function ProfilePage() {
  const { user, isAuthenticated, logout, updatePreferences } = useAuthStore();
  const { orders } = useOrderStore();
  const { entries, dailyGoal, todayCalories } = useFoodLogStore();
  const router = useRouter();
  const [editPrefs, setEditPrefs] = useState(false);
  const [localPrefs, setLocalPrefs] = useState(user?.preferences ?? []);

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-6">
        <span className="text-7xl animate-float">👤</span>
        <h1 className="text-2xl font-black text-white">Not signed in</h1>
        <Link href="/login" className="px-6 py-3 rounded-2xl font-bold"
          style={{ background: "linear-gradient(135deg,#FFD700,#FF8C00)", color: "#1A0000" }}>
          Sign In →
        </Link>
      </div>
    );
  }

  const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);
  const todayCal = todayCalories();

  function togglePref(cat: string) {
    setLocalPrefs((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  function savePrefs() {
    updatePreferences(localPrefs);
    setEditPrefs(false);
  }

  function handleLogout() {
    logout();
    router.push("/");
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 pb-32">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}>
          <ArrowLeft size={16} color="#ccc" />
        </Link>
        <h1 className="text-2xl font-black text-white">My Profile</h1>
      </div>

      {/* Avatar card */}
      <div className="rounded-3xl p-6 mb-4 flex items-center gap-5"
        style={{ background: "linear-gradient(135deg,#1A0A0A,#2A1010)", border: "1px solid rgba(255,215,0,0.12)" }}>
        <div className="text-6xl">{user.avatar}</div>
        <div className="flex-1">
          <h2 className="text-xl font-black text-white">{user.name}</h2>
          <p style={{ color: "#7A5555", fontSize: "0.8rem" }}>{user.email}</p>
          <p style={{ color: "#555", fontSize: "0.7rem", marginTop: "0.25rem" }}>
            Member since {new Date(user.joinedAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </p>
        </div>
        <div className="flex flex-col items-center">
          <Award size={28} color="#FFD700" />
          <span className="text-xs font-bold mt-1" style={{ color: "#FFD700" }}>
            {orders.length >= 5 ? "Gold" : orders.length >= 2 ? "Silver" : "Starter"}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        {[
          { label: "Orders", value: orders.length, icon: <ShoppingBag size={18} color="#FFD700" />, color: "#FFD700" },
          { label: "Today's kcal", value: todayCal.toLocaleString(), icon: <BarChart2 size={18} color="#22C55E" />, color: "#22C55E" },
          { label: "Spent", value: `$${totalSpent.toFixed(0)}`, icon: <Utensils size={18} color="#FF8C00" />, color: "#FF8C00" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl p-3 text-center"
            style={{ background: "#1A0A0A", border: "1px solid rgba(255,255,255,0.07)" }}>
            <div className="flex justify-center mb-1">{stat.icon}</div>
            <p className="font-black text-lg" style={{ color: stat.color }}>{stat.value}</p>
            <p style={{ color: "#7A5555", fontSize: "0.65rem" }}>{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Food preferences */}
      <div className="rounded-2xl p-5 mb-4"
        style={{ background: "#1A0A0A", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Heart size={18} color="#FF69B4" />
            <span className="font-bold text-white">Food Preferences</span>
          </div>
          <button
            onClick={() => editPrefs ? savePrefs() : setEditPrefs(true)}
            className="text-xs font-bold px-3 py-1 rounded-lg"
            style={{ background: editPrefs ? "linear-gradient(135deg,#FFD700,#FF8C00)" : "rgba(255,215,0,0.08)", color: editPrefs ? "#1A0000" : "#FFD700" }}
          >
            {editPrefs ? "Save" : "Edit"}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_OPTIONS.map((cat) => {
            const selected = localPrefs.includes(cat);
            return (
              <button
                key={cat}
                onClick={() => editPrefs && togglePref(cat)}
                className="px-3 py-1.5 rounded-full text-sm font-bold transition-all duration-200"
                style={{
                  background: selected ? "rgba(255,215,0,0.15)" : "rgba(255,255,255,0.04)",
                  border: `1.5px solid ${selected ? "rgba(255,215,0,0.4)" : "rgba(255,255,255,0.08)"}`,
                  color: selected ? "#FFD700" : "#7A5555",
                  cursor: editPrefs ? "pointer" : "default",
                  transform: selected && editPrefs ? "scale(1.05)" : "none",
                }}
              >
                {CATEGORY_EMOJIS[cat]} {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            );
          })}
        </div>
        {user.preferences.length === 0 && !editPrefs && (
          <p className="text-xs mt-3" style={{ color: "#555" }}>No preferences set — click Edit to add some</p>
        )}
      </div>

      {/* Quick links */}
      <div className="flex flex-col gap-2 mb-6">
        {[
          { href: "/orders", label: "My Orders", icon: <ShoppingBag size={18} />, color: "#FFD700" },
          { href: "/track", label: "Food Tracker", icon: <BarChart2 size={18} />, color: "#22C55E" },
          { href: "/suggestions", label: "AI Suggestions", icon: "✨", color: "#FF69B4" },
          { href: "/ai-studio", label: "AI 3D Studio", icon: "🤖", color: "#3B82F6" },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 p-4 rounded-xl transition-all hover:scale-[1.01]"
            style={{ background: "#1A0A0A", border: "1px solid rgba(255,255,255,0.06)" }}
          >
            <span style={{ color: item.color }}>{item.icon}</span>
            <span className="flex-1 font-semibold text-sm text-white">{item.label}</span>
            <ChevronRight size={16} color="#7A5555" />
          </Link>
        ))}
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
        style={{ background: "rgba(204,0,0,0.12)", border: "1px solid rgba(204,0,0,0.25)", color: "#FF6060" }}
      >
        <LogOut size={18} /> Sign Out
      </button>
    </div>
  );
}
