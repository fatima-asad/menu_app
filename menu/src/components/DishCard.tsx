"use client";

import Link from "next/link";
import { Star, Clock, Zap } from "lucide-react";
import type { Dish } from "@/data/dishes";

type Props = { dish: Dish; index: number };

const categoryColors: Record<string, string> = {
  spicy:    "#CC0000",
  sweet:    "#FF69B4",
  fastfood: "#FF8C00",
  healthy:  "#22C55E",
};

const bgGradients: Record<string, string> = {
  spicy:    "linear-gradient(135deg, #3A0000 0%, #1A0A0A 100%)",
  sweet:    "linear-gradient(135deg, #2A0020 0%, #1A0A0A 100%)",
  fastfood: "linear-gradient(135deg, #2A1500 0%, #1A0A0A 100%)",
  healthy:  "linear-gradient(135deg, #001A10 0%, #1A0A0A 100%)",
};

export default function DishCard({ dish, index }: Props) {
  const color = categoryColors[dish.category] ?? "#FFD700";
  const bg    = bgGradients[dish.category]   ?? "linear-gradient(135deg,#1A0A0A,#0D0000)";

  return (
    <Link
      href={`/dish/${dish.id}`}
      className="card-hover block rounded-2xl overflow-hidden group cursor-pointer"
      style={{
        background: bg,
        border: "1px solid rgba(255,255,255,0.07)",
        animationDelay: `${index * 80}ms`,
      }}
    >
      {/* Emoji hero area */}
      <div
        className="relative flex items-center justify-center"
        style={{
          height: 140,
          background: `radial-gradient(circle at 50% 60%, ${color}22 0%, transparent 70%)`,
          borderBottom: `1px solid ${color}22`,
        }}
      >
        {/* Floating emoji */}
        <span
          className="text-7xl leading-none select-none"
          style={{
            filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.6))",
            animation: `float ${2.5 + index * 0.3}s ease-in-out infinite`,
          }}
        >
          {dish.emoji}
        </span>

        {/* Category badge */}
        <span
          className="absolute top-3 left-3 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wide"
          style={{ background: `${color}30`, color, border: `1px solid ${color}40` }}
        >
          {dish.category === "fastfood" ? "fast food" : dish.category}
        </span>

        {/* Rating badge */}
        <span
          className="absolute top-3 right-3 flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full"
          style={{ background: "rgba(0,0,0,0.5)", color: "#FFD700" }}
        >
          <Star size={11} fill="#FFD700" strokeWidth={0} />
          {dish.rating}
        </span>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col gap-3">
        <div>
          <h3 className="font-bold text-white text-base leading-tight mb-1 group-hover:text-yellow-300 transition-colors duration-200">
            {dish.name}
          </h3>
          <p className="text-xs" style={{ color: "#7A5555" }}>
            📍 {dish.restaurant}
          </p>
        </div>

        {/* Meta row */}
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-xs" style={{ color: "#7A5555" }}>
            <Clock size={11} />
            {dish.prepTime}
          </span>
          <span className="flex items-center gap-1 text-xs" style={{ color: "#7A5555" }}>
            <Zap size={11} />
            {dish.calories} kcal
          </span>
        </div>

        {/* Price + CTA */}
        <div className="flex items-center justify-between mt-1">
          <span className="text-xl font-black" style={{ color: "#FFD700" }}>
            ${dish.price.toFixed(2)}
          </span>
          <span
            className="text-xs font-bold px-4 py-2 rounded-full transition-all duration-200 group-hover:scale-105 active:scale-95"
            style={{
              background: "#FFD700",
              color: "#1A0000",
            }}
          >
            View →
          </span>
        </div>
      </div>
    </Link>
  );
}
