"use client";

import { useState, useEffect, Suspense, lazy } from "react";
import { Search, Sparkles, BarChart2, Cpu, ChevronRight, Loader2 } from "lucide-react";
import { dishes as staticDishes, Dish } from "@/data/dishes";
import { supabase } from "@/lib/supabase";
import CategoryBar from "@/components/CategoryBar";
import DishCard from "@/components/DishCard";
import Link from "next/link";

const FoodModel3D = lazy(() => import("@/components/FoodModel3D"));

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [liveDishes, setLiveDishes] = useState<Dish[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchDishes() {
      try {
        const { data, error } = await supabase
          .from("dishes")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;

        if (data && data.length > 0) {
          // Transform snake_case from DB to camelCase for UI
          const transformed: Dish[] = data.map((d: any) => ({
            id: d.id,
            name: d.name,
            price: Number(d.price),
            restaurant: d.restaurant,
            category: d.category,
            emoji: d.emoji || "🍽️",
            description: d.description,
            rating: Number(d.rating),
            calories: d.calories,
            prepTime: d.prep_time || "10 min",
            nutrition: d.nutrition,
            tags: d.tags || [],
            imageUrl: d.image_url,
            modelUrl: d.model_url
          }));
          setLiveDishes(transformed);
        } else {
          setLiveDishes(staticDishes);
        }
      } catch (err) {
        console.error("Error fetching dishes:", err);
        setLiveDishes(staticDishes);
      } finally {
        setIsLoading(false);
      }
    }

    fetchDishes();
  }, []);

  const displayDishes = liveDishes.length > 0 ? liveDishes : staticDishes;

  const filtered = displayDishes.filter((d) => {
    const matchCat = activeCategory === "all" || d.category === activeCategory;
    const matchQ =
      d.name.toLowerCase().includes(query.toLowerCase()) ||
      d.restaurant.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQ;
  });

  return (
    <div className="max-w-5xl mx-auto">
      {/* ───── HERO ───── */}
      <section
        className="relative overflow-hidden px-6 pt-8 pb-6"
        style={{
          background: "radial-gradient(ellipse 80% 60% at 50% -10%, #CC000030 0%, transparent 70%)",
        }}
      >
        <div className="flex flex-col lg:flex-row gap-8 items-center">
          {/* Text side */}
          <div className="flex-1 animate-slide-up">
            <span
              className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full mb-5"
              style={{
                background: "rgba(204,0,0,0.2)",
                border: "1px solid rgba(204,0,0,0.35)",
                color: "#FF8080",
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse inline-block" />
              Live Menu · AI Powered
            </span>

            <h1
              className="text-4xl sm:text-5xl font-black leading-tight mb-3"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              See Your Food{" "}
              <span className="gradient-text">in 3D</span>
              <br />
              Before You Order
            </h1>

            <p className="text-sm sm:text-base mb-6" style={{ color: "#9A6060" }}>
              Browse dishes in stunning 3D · Place on your table with AR
              <br className="hidden sm:block" />
              Track nutrition · Get AI-powered suggestions 🍽️
            </p>

            {/* Search */}
            <div
              id="search-bar"
              className="flex items-center gap-3 rounded-2xl px-4 py-3 w-full max-w-md mb-5"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1.5px solid rgba(255,215,0,0.2)",
              }}
            >
              <Search size={18} color="#FFD700" />
              <input
                id="search-input"
                type="text"
                placeholder="Search dishes or restaurants…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 bg-transparent outline-none text-sm text-white placeholder-stone-600"
              />
            </div>

            {/* Feature pills */}
            <div className="flex flex-wrap gap-2">
              {[
                { href: "/suggestions", label: "✨ AI Picks", color: "#FFD700" },
                { href: "/track", label: "📊 Track Food", color: "#22C55E" },
                { href: "/ai-studio", label: "🤖 3D Studio", color: "#3B82F6" },
                { href: "/orders", label: "📦 Orders", color: "#FF8C00" },
              ].map((p) => (
                <Link
                  key={p.href}
                  href={p.href}
                  className="text-xs font-bold px-3 py-1.5 rounded-full transition-all hover:scale-105"
                  style={{ background: `${p.color}18`, color: p.color, border: `1px solid ${p.color}30` }}
                >
                  {p.label}
                </Link>
              ))}
            </div>
          </div>

          {/* 3D Hero model */}
          <div
            className="w-full lg:w-[380px] flex-shrink-0 rounded-3xl overflow-hidden"
            style={{
              height: 340,
              border: "1px solid rgba(255,215,0,0.12)",
              background: "radial-gradient(ellipse at 50% 50%, rgba(204,0,0,0.08) 0%, #1A0A0A 80%)",
            }}
          >
            <Suspense
              fallback={
                <div className="flex items-center justify-center" style={{ height: "100%" }}>
                  <div className="w-12 h-12 rounded-full border-2 border-t-transparent border-yellow-400 animate-spin" />
                </div>
              }
            >
              <FoodModel3D category="spicy" height={340} />
            </Suspense>
          </div>
        </div>

        {/* Stats row */}
        <div className="flex gap-6 mt-8 flex-wrap">
          {[
            { label: "Dishes",      value: `${displayDishes.length}+`, emoji: "🍽️" },
            { label: "Restaurants", value: "8",                        emoji: "🏠" },
            { label: "Avg Rating",  value: "4.7★",                     emoji: "⭐" },
            { label: "3D Models",   value: displayDishes.length,       emoji: "🌀" },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-2">
              <span className="text-lg">{s.emoji}</span>
              <div>
                <p className="text-sm font-black" style={{ color: "#FFD700" }}>{s.value}</p>
                <p className="text-xs" style={{ color: "#7A5555" }}>{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ───── FEATURE CARDS ───── */}
      <section className="px-4 mt-6 mb-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              href: "/ai-studio",
              icon: <Cpu size={24} color="#3B82F6" />,
              title: "AI 3D Studio",
              desc: "Describe any food, watch AI build the 3D model",
              color: "#3B82F6",
            },
            {
              href: "/suggestions",
              icon: <Sparkles size={24} color="#FFD700" />,
              title: "AI Food Picks",
              desc: "Personalised suggestions based on your goals",
              color: "#FFD700",
            },
            {
              href: "/track",
              icon: <BarChart2 size={24} color="#22C55E" />,
              title: "Food Tracker",
              desc: "Track calories, protein, carbs and fat daily",
              color: "#22C55E",
            },
          ].map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="rounded-2xl p-4 flex flex-col gap-2 group transition-all hover:scale-[1.02]"
              style={{ background: "#1A0A0A", border: `1px solid ${card.color}20` }}
            >
              <div className="flex items-center justify-between">
                {card.icon}
                <ChevronRight size={16} color="#555" className="transition-transform group-hover:translate-x-1" />
              </div>
              <p className="font-black text-white">{card.title}</p>
              <p style={{ color: "#7A5555", fontSize: "0.78rem" }}>{card.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ───── CATEGORIES ───── */}
      <section id="menu" className="mt-4 mb-2">
        <h2
          className="px-4 text-sm font-bold uppercase tracking-widest mb-3"
          style={{ color: "#7A5555" }}
        >
          Browse by Mood
        </h2>
        <CategoryBar active={activeCategory} onChange={setActiveCategory} />
      </section>

      {/* ───── DISH GRID ───── */}
      <section className="px-4 mt-4 pb-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-black text-white">
            {activeCategory === "all"
              ? "All Dishes"
              : `${activeCategory === "fastfood" ? "Fast Food" : activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)} Picks`}
          </h2>
          <span
            className="text-xs font-semibold px-3 py-1 rounded-full"
            style={{ background: "rgba(255,215,0,0.1)", color: "#FFD700" }}
          >
            {isLoading ? "..." : filtered.length} items
          </span>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 size={40} className="text-yellow-500 animate-spin" />
            <p className="text-sm font-bold text-gray-500">Connecting to MenuVerse Live...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <span className="text-6xl animate-wiggle">🍽️</span>
            <p className="font-bold text-white">No dishes found</p>
            <p className="text-sm" style={{ color: "#7A5555" }}>
              Try a different search or category
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {filtered.map((dish, i) => (
              <DishCard key={dish.id} dish={dish} index={i} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
