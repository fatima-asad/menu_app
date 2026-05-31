"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles, Star, Clock, Zap, ShoppingCart } from "lucide-react";
import { dishes, type Dish } from "@/data/dishes";
import { useFoodLogStore } from "@/store/useFoodLogStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";

// ─── AI reasoning engine ──────────────────────────────────────────────────────
type Suggestion = {
  dish: Dish;
  score: number;
  reasons: string[];
};

function computeSuggestions(
  logEntries: ReturnType<typeof useFoodLogStore.getState>["entries"],
  dailyGoal: number,
  todayCal: number,
): Suggestion[] {
  const calRemaining = dailyGoal - todayCal;

  // Count categories user has eaten
  const catCount: Record<string, number> = {};
  const dishCount: Record<string, number> = {};
  logEntries.forEach((e) => {
    const d = dishes.find((x) => x.id === e.dishId);
    if (!d) return;
    catCount[d.category] = (catCount[d.category] || 0) + 1;
    dishCount[e.dishId] = (dishCount[e.dishId] || 0) + 1;
  });

  const favCat = Object.entries(catCount).sort((a, b) => b[1] - a[1])[0]?.[0];

  return dishes
    .map((dish): Suggestion => {
      let score = 0;
      const reasons: string[] = [];

      // Calorie fit
      if (dish.calories <= calRemaining && calRemaining > 0) {
        score += 25;
        if (dish.calories <= calRemaining * 0.5) {
          reasons.push("💚 Light on remaining budget");
        } else {
          reasons.push("✅ Fits your daily goal");
        }
      } else if (calRemaining <= 0) {
        if (dish.category === "healthy") {
          score += 10;
          reasons.push("🥗 Healthy choice for a full day");
        }
      }

      // Favourite category
      if (favCat && dish.category === favCat) {
        score += 20;
        reasons.push(`❤️ Matches your love of ${favCat} food`);
      }

      // High protein
      if (dish.nutrition.protein >= 30) {
        score += 15;
        reasons.push("💪 High protein");
      }

      // High rating
      if (dish.rating >= 4.8) {
        score += 10;
        reasons.push("⭐ Fan favourite");
      }

      // Low cal
      if (dish.calories <= 350) {
        score += 12;
        reasons.push("🌿 Low calorie pick");
      }

      // Never tried
      if (!dishCount[dish.id]) {
        score += 8;
        reasons.push("🆕 New for you");
      }

      // Healthy bonus
      if (dish.category === "healthy") {
        score += 5;
        reasons.push("🥦 Nutritious choice");
      }

      // Dedup reasons (keep top 3)
      const topReasons = [...new Set(reasons)].slice(0, 3);

      return { dish, score, reasons: topReasons };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);
}

const categoryColors: Record<string, string> = {
  spicy: "#CC0000", sweet: "#FF69B4", fastfood: "#FF8C00", healthy: "#22C55E",
};

export default function SuggestionsPage() {
  const { entries, dailyGoal, todayCalories } = useFoodLogStore();
  const { user, isAuthenticated } = useAuthStore();
  const { add } = useCartStore();
  const todayCal = todayCalories();

  const suggestions = useMemo(() => computeSuggestions(entries, dailyGoal, todayCal), [entries, dailyGoal, todayCal]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 pb-32">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <Link href="/" className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}>
          <ArrowLeft size={16} color="#ccc" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Sparkles size={22} color="#FFD700" /> AI Food Picks
          </h1>
          <p style={{ color: "#7A5555", fontSize: "0.8rem" }}>
            Personalised for{" "}
            <span style={{ color: "#FFD700" }}>
              {isAuthenticated && user ? user.name.split(" ")[0] : "you"}
            </span>
          </p>
        </div>
      </div>

      {/* Context pill */}
      <div className="flex gap-2 flex-wrap mt-4 mb-6">
        {[
          { label: `${todayCal} kcal eaten today`, color: "#FF8C00" },
          { label: `${Math.max(dailyGoal - todayCal, 0)} kcal remaining`, color: "#22C55E" },
          { label: `${entries.length} meals tracked`, color: "#3B82F6" },
        ].map((chip) => (
          <span key={chip.label} className="text-xs font-semibold px-3 py-1 rounded-full"
            style={{ background: `${chip.color}18`, color: chip.color, border: `1px solid ${chip.color}30` }}>
            {chip.label}
          </span>
        ))}
      </div>

      {/* How it works */}
      <div className="rounded-2xl p-4 mb-6"
        style={{ background: "rgba(255,215,0,0.05)", border: "1px solid rgba(255,215,0,0.1)" }}>
        <p className="text-xs font-bold" style={{ color: "#FFD700" }}>🤖 How AI Picks Work</p>
        <p className="text-xs mt-1" style={{ color: "#7A5555" }}>
          Our AI analyses your calorie budget, favourite categories, nutritional balance, and meal history to suggest dishes that fit your lifestyle right now.
        </p>
      </div>

      {/* Suggestions grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {suggestions.map(({ dish, score, reasons }, i) => {
          const color = categoryColors[dish.category] ?? "#FFD700";
          return (
            <div
              key={dish.id}
              className="rounded-2xl overflow-hidden"
              style={{
                background: "#1A0A0A",
                border: `1px solid ${i === 0 ? "rgba(255,215,0,0.3)" : "rgba(255,255,255,0.07)"}`,
                position: "relative",
              }}
            >
              {/* Top pick badge */}
              {i === 0 && (
                <div
                  className="absolute top-0 left-0 right-0 flex justify-center"
                  style={{ zIndex: 10, marginTop: "-1px" }}
                >
                  <span className="text-[10px] font-black px-3 py-0.5 rounded-b-lg"
                    style={{ background: "linear-gradient(90deg,#FFD700,#FF8C00)", color: "#1A0000" }}>
                    ✨ TOP AI PICK
                  </span>
                </div>
              )}

              {/* Emoji zone */}
              <div
                className="relative flex items-center justify-center"
                style={{
                  height: 120,
                  background: `radial-gradient(circle at 50% 60%, ${color}22 0%, transparent 70%)`,
                  borderBottom: `1px solid ${color}22`,
                }}
              >
                <span className="text-6xl" style={{ filter: "drop-shadow(0 8px 20px rgba(0,0,0,0.6))", animation: `float ${2.5 + i * 0.2}s ease-in-out infinite` }}>
                  {dish.emoji}
                </span>
                <span className="absolute top-2 right-2 text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{ background: "rgba(0,0,0,0.55)", color: "#FFD700" }}>
                  <Star size={10} fill="#FFD700" strokeWidth={0} className="inline mr-0.5" />
                  {dish.rating}
                </span>
                {/* AI score */}
                <span className="absolute top-2 left-2 text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{ background: "rgba(0,0,0,0.55)", color: "#22C55E" }}>
                  {score}pts
                </span>
              </div>

              <div className="p-4">
                <h3 className="font-bold text-white text-base mb-0.5">{dish.name}</h3>
                <p className="text-xs mb-3" style={{ color: "#7A5555" }}>📍 {dish.restaurant}</p>

                {/* AI reasons */}
                <div className="flex flex-col gap-1 mb-3">
                  {reasons.map((r) => (
                    <span key={r} className="text-xs px-2 py-1 rounded-lg"
                      style={{ background: "rgba(255,255,255,0.04)", color: "#9A6060" }}>
                      {r}
                    </span>
                  ))}
                </div>

                {/* Meta */}
                <div className="flex items-center gap-3 mb-3">
                  <span className="flex items-center gap-1 text-xs" style={{ color: "#7A5555" }}>
                    <Clock size={11} />{dish.prepTime}
                  </span>
                  <span className="flex items-center gap-1 text-xs" style={{ color: "#7A5555" }}>
                    <Zap size={11} />{dish.calories} kcal
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xl font-black" style={{ color: "#FFD700" }}>${dish.price.toFixed(2)}</span>
                  <div className="flex gap-2">
                    <Link href={`/dish/${dish.id}`}
                      className="text-xs font-bold px-3 py-1.5 rounded-full"
                      style={{ background: "rgba(255,255,255,0.07)", color: "#ccc" }}>
                      View
                    </Link>
                    <button
                      onClick={() => add(dish)}
                      className="text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1 transition-all hover:scale-105"
                      style={{ background: "linear-gradient(135deg,#FFD700,#FF8C00)", color: "#1A0000" }}
                    >
                      <ShoppingCart size={12} /> Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tip */}
      <div className="mt-6 rounded-2xl p-4 text-center"
        style={{ background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.07)" }}>
        <p style={{ color: "#7A5555", fontSize: "0.8rem" }}>
          💡 Track more meals in{" "}
          <Link href="/track" style={{ color: "#FFD700", fontWeight: 700 }}>Food Tracker</Link>{" "}
          for smarter AI picks
        </p>
      </div>
    </div>
  );
}
