"use client";

import { useState, useEffect, Suspense, lazy } from "react";
import { useParams, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Star, Clock, Zap, Plus, Minus, ShoppingCart, Cpu, Eye, BarChart2, Loader2 } from "lucide-react";
import { dishes as staticDishes, Dish } from "@/data/dishes";
import { supabase } from "@/lib/supabase";
import { useCartStore } from "@/store/useCartStore";
import { useFoodLogStore } from "@/store/useFoodLogStore";

const FoodModel3D = lazy(() => import("@/components/FoodModel3D"));
const ARViewer = lazy(() => import("@/components/ARViewer"));

const categoryColors: Record<string, string> = {
  spicy: "#CC0000", sweet: "#FF69B4", fastfood: "#FF8C00", healthy: "#22C55E",
};

type Tab = "details" | "3d";

export default function DishDetailPage() {
  const params = useParams();
  const [dish, setDish] = useState<Dish | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [tab, setTab] = useState<Tab>("details");
  const [showAR, setShowAR] = useState(false);
  const [logged, setLogged] = useState(false);

  useEffect(() => {
    async function fetchDish() {
      try {
        const { data, error } = await supabase
          .from("dishes")
          .select("*")
          .eq("id", params.id)
          .single();

        if (error) {
          // If not found in DB, check static
          const staticMatch = staticDishes.find(d => d.id === params.id);
          if (staticMatch) setDish(staticMatch);
        } else if (data) {
          setDish({
            id: data.id,
            name: data.name,
            price: Number(data.price),
            restaurant: data.restaurant,
            category: data.category,
            emoji: data.emoji || "🍽️",
            description: data.description,
            rating: Number(data.rating),
            calories: data.calories,
            prepTime: data.prep_time || "10 min",
            nutrition: data.nutrition,
            tags: data.tags || [],
            imageUrl: data.image_url,
            modelUrl: data.model_url
          });
        }
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchDish();
  }, [params.id]);

  const { add } = useCartStore();
  const { logMeal } = useFoodLogStore();

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <Loader2 size={40} className="text-yellow-500 animate-spin" />
      <p className="text-sm font-bold text-gray-500">Loading Dish Details...</p>
    </div>
  );

  if (!dish) notFound();

  const color = categoryColors[dish.category] ?? "#FFD700";

  // Related dishes (for now from static or we could fetch)
  const related = staticDishes.filter((d) => d.category === dish.category && d.id !== dish.id).slice(0, 3);

  const handleAdd = () => {
    add(dish);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleLog = () => {
    logMeal({
      dishId: dish.id,
      dishName: dish.name,
      dishEmoji: dish.emoji,
      calories: dish.calories,
      protein: dish.nutrition.protein,
      carbs: dish.nutrition.carbs,
      fat: dish.nutrition.fat,
      qty,
    });
    setLogged(true);
    setTimeout(() => setLogged(false), 2500);
  };

  return (
    <>
      {showAR && (
        <Suspense fallback={null}>
          <ARViewer category={dish.category} dishName={dish.name} modelUrl={dish.modelUrl} onClose={() => setShowAR(false)} />
        </Suspense>
      )}

      <div className="max-w-lg mx-auto min-h-screen pb-32">
        {/* Hero zone */}
        <div
          className="relative flex flex-col items-center justify-center pt-10 pb-6 px-6"
          style={{
            background: `radial-gradient(ellipse 70% 60% at 50% 40%, ${color}22 0%, transparent 80%)`,
            minHeight: 220,
          }}
        >
          {/* Back */}
          <Link
            href="/"
            className="absolute top-4 left-4 flex items-center gap-2 text-sm font-semibold px-3 py-2 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
            style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", color: "#ccc" }}
          >
            <ArrowLeft size={16} /> Back
          </Link>

          {/* AR Button */}
          <button
            onClick={() => setShowAR(true)}
            className="absolute top-4 right-4 flex items-center gap-2 text-xs font-bold px-3 py-2 rounded-xl transition-all hover:scale-105"
            style={{ background: "rgba(59,130,246,0.18)", border: "1px solid rgba(59,130,246,0.3)", color: "#60A5FA" }}
          >
            <Eye size={14} /> AR View
          </button>

          {/* Giant emoji */}
          <span
            className="text-[100px] leading-none select-none animate-float"
            style={{ filter: "drop-shadow(0 16px 40px rgba(0,0,0,0.7))" }}
          >
            {dish.emoji}
          </span>
          <div className="w-28 h-5 rounded-full mt-2 blur-xl" style={{ background: `${color}40` }} />
        </div>

        {/* Tabs */}
        <div className="flex mx-4 mb-0 rounded-2xl p-1 gap-1"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
          {([["details", "📋 Details"], ["3d", "🌀 3D View"]] as [Tab, string][]).map(([t, label]) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="flex-1 py-2.5 rounded-xl text-sm font-bold transition-all duration-200"
              style={{
                background: tab === t ? `${color}22` : "transparent",
                color: tab === t ? color : "#7A5555",
                border: tab === t ? `1px solid ${color}40` : "1px solid transparent",
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        {tab === "3d" ? (
          <div className="mx-4 mt-3 rounded-3xl overflow-hidden"
            style={{ border: "1px solid rgba(255,215,0,0.1)", background: "#1A0A0A" }}>
            <Suspense fallback={
              <div className="flex items-center justify-center" style={{ height: 380 }}>
                <div className="w-12 h-12 rounded-full border-2 border-t-transparent border-yellow-400 animate-spin" />
              </div>
            }>
              <FoodModel3D category={dish.category} modelUrl={dish.modelUrl} height={380} />
            </Suspense>
            <div className="p-3 text-center">
              <p style={{ color: "#7A5555", fontSize: "0.72rem" }}>
                Drag to rotate · Scroll to zoom · Tap AR View for augmented reality
              </p>
            </div>
          </div>
        ) : (
          <div className="mx-4 mt-3 rounded-3xl p-6 flex flex-col gap-5"
            style={{ background: "#1A0A0A", border: "1px solid rgba(255,255,255,0.07)" }}>
            {/* Category badge */}
            <span className="self-start text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide"
              style={{ background: `${color}25`, color, border: `1px solid ${color}35` }}>
              {dish.category === "fastfood" ? "Fast Food" : dish.category}
            </span>

            {/* Name & restaurant */}
            <div>
              <h1 className="text-3xl font-black text-white leading-tight mb-1">{dish.name}</h1>
              <p className="text-sm" style={{ color: "#7A5555" }}>📍 {dish.restaurant}</p>
            </div>

            {/* Stats row */}
            <div className="flex gap-3 flex-wrap">
              {[
                { icon: <Star size={13} fill="#FFD700" strokeWidth={0} />, val: `${dish.rating} Rating`, col: "#FFD700" },
                { icon: <Clock size={13} />, val: dish.prepTime, col: "#9CA3AF" },
                { icon: <Zap size={13} />, val: `${dish.calories} kcal`, col: "#9CA3AF" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-1.5 px-3 py-2 rounded-xl"
                  style={{ background: "rgba(255,255,255,0.04)", color: item.col }}>
                  {item.icon}
                  <span className="text-sm font-semibold">{item.val}</span>
                </div>
              ))}
            </div>

            {/* Description */}
            <p className="text-sm leading-relaxed" style={{ color: "#9A6060" }}>{dish.description}</p>

            {/* Tags */}
            <div className="flex flex-wrap gap-2">
              {dish.tags.map((tag) => (
                <span key={tag} className="text-xs px-2.5 py-1 rounded-full"
                  style={{ background: "rgba(255,255,255,0.04)", color: "#7A5555" }}>
                  #{tag}
                </span>
              ))}
            </div>

            {/* Nutrition */}
            <div>
              <p className="text-xs font-bold mb-2" style={{ color: "#7A5555" }}>NUTRITION PER SERVING</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: "Protein", val: `${dish.nutrition.protein}g`, color: "#3B82F6" },
                  { label: "Carbs", val: `${dish.nutrition.carbs}g`, color: "#FFD700" },
                  { label: "Fat", val: `${dish.nutrition.fat}g`, color: "#FF8C00" },
                ].map((n) => (
                  <div key={n.label} className="rounded-xl p-2 text-center"
                    style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${n.color}20` }}>
                    <p className="font-black" style={{ color: n.color }}>{n.val}</p>
                    <p style={{ color: "#555", fontSize: "0.65rem" }}>{n.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }} />

            {/* Qty */}
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white">Quantity</span>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-90"
                  style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", color: "#ccc" }}
                >
                  <Minus size={16} />
                </button>
                <span className="text-2xl font-black text-white w-6 text-center">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="w-9 h-9 rounded-full flex items-center justify-center"
                  style={{ background: "#FFD700", color: "#1A0000" }}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs" style={{ color: "#7A5555" }}>Total Price</p>
                <p className="text-3xl font-black" style={{ color: "#FFD700" }}>
                  ${(dish.price * qty).toFixed(2)}
                </p>
              </div>
              {qty > 1 && (
                <p className="text-xs" style={{ color: "#7A5555" }}>
                  ${dish.price.toFixed(2)} × {qty}
                </p>
              )}
            </div>

            {/* CTAs */}
            <button
              id="add-to-cart-btn"
              onClick={handleAdd}
              className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl text-base font-black transition-all duration-200 hover:scale-[1.02] active:scale-[0.97]"
              style={{
                background: added ? "linear-gradient(135deg,#22C55E,#16A34A)" : "linear-gradient(135deg,#FFD700,#FF8C00)",
                color: "#1A0000",
                boxShadow: added ? "0 0 30px rgba(34,197,94,0.45)" : "0 0 30px rgba(255,215,0,0.4)",
              }}
            >
              {added ? <>✅ Added to Cart!</> : <><ShoppingCart size={20} />Add to Cart</>}
            </button>

            {/* Log meal */}
            <button
              onClick={handleLog}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold transition-all hover:scale-[1.01]"
              style={{
                background: logged ? "rgba(34,197,94,0.15)" : "rgba(59,130,246,0.12)",
                border: `1px solid ${logged ? "rgba(34,197,94,0.3)" : "rgba(59,130,246,0.2)"}`,
                color: logged ? "#22C55E" : "#60A5FA",
              }}
            >
              <BarChart2 size={16} />
              {logged ? "✅ Logged to Tracker!" : "Log to Food Tracker"}
            </button>
          </div>
        )}

        {/* Related dishes */}
        {related.length > 0 && (
          <div className="px-4 mt-6">
            <h2 className="font-black text-white mb-3">More Like This</h2>
            <div className="flex gap-3 overflow-x-auto scroll-x pb-2">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={`/dish/${r.id}`}
                  className="flex-shrink-0 w-32 rounded-2xl p-3 text-center transition-all hover:scale-105"
                  style={{ background: "#1A0A0A", border: "1px solid rgba(255,255,255,0.07)" }}
                >
                  <span className="text-3xl block mb-1">{r.emoji}</span>
                  <p className="text-xs font-bold text-white truncate">{r.name}</p>
                  <p className="text-xs font-black mt-1" style={{ color: "#FFD700" }}>${r.price.toFixed(2)}</p>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="h-6" />
      </div>
    </>
  );
}
