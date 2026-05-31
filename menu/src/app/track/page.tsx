"use client";

import { useState } from "react";
import { ArrowLeft, Plus, Target, Trash2, Flame, Beef, Wheat, Droplet } from "lucide-react";
import Link from "next/link";
import { useFoodLogStore } from "@/store/useFoodLogStore";
import { useAuthStore } from "@/store/useAuthStore";
import { dishes } from "@/data/dishes";

function MacroBar({ label, value, max, color, icon }: { label: string; value: number; max: number; color: string; icon: React.ReactNode }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div>
      <div className="flex justify-between items-center mb-1.5">
        <div className="flex items-center gap-1.5" style={{ color }}>
          {icon}
          <span style={{ fontSize: "0.8rem", fontWeight: 700 }}>{label}</span>
        </div>
        <span style={{ color: "#9A6060", fontSize: "0.75rem" }}>{Math.round(value)}g</span>
      </div>
      <div style={{ height: 8, background: "rgba(255,255,255,0.06)", borderRadius: 99 }}>
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${color}aa, ${color})`,
            borderRadius: 99,
            transition: "width 0.8s ease",
          }}
        />
      </div>
    </div>
  );
}

function CalorieRing({ value, goal }: { value: number; goal: number }) {
  const size = 200;
  const stroke = 18;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value / goal, 1);
  const offset = circ - pct * circ;
  const color = pct < 0.5 ? "#22C55E" : pct < 0.85 ? "#FFD700" : "#CC0000";

  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.8s ease, stroke 0.6s ease" }}
        />
      </svg>
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center"
      }}>
        <span style={{ fontSize: "2rem", fontWeight: 900, color, lineHeight: 1 }}>{value.toLocaleString()}</span>
        <span style={{ fontSize: "0.7rem", color: "#7A5555", marginTop: "0.2rem" }}>of {goal.toLocaleString()} kcal</span>
        <span style={{ fontSize: "0.65rem", color, fontWeight: 700, marginTop: "0.3rem" }}>
          {pct >= 1 ? "🎯 Goal Reached!" : pct >= 0.85 ? "⚠️ Almost Full" : pct >= 0.5 ? "✅ On Track" : "💪 Keep Going"}
        </span>
      </div>
    </div>
  );
}

export default function TrackPage() {
  const {
    entries, dailyGoal, setDailyGoal, logMeal, removeEntry,
    todayEntries, todayCalories, todayMacros
  } = useFoodLogStore();
  const { isAuthenticated } = useAuthStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedDishId, setSelectedDishId] = useState(dishes[0].id);
  const [qty, setQty] = useState(1);
  const [goalInput, setGoalInput] = useState(String(dailyGoal));
  const [editGoal, setEditGoal] = useState(false);

  const todayCal = todayCalories();
  const macros = todayMacros();
  const todayLog = todayEntries();
  const remaining = Math.max(dailyGoal - todayCal, 0);

  function handleLog() {
    const dish = dishes.find((d) => d.id === selectedDishId)!;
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
    setShowAddModal(false);
    setQty(1);
  }

  function formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 pb-32">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}>
          <ArrowLeft size={16} color="#ccc" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-white">Food Tracker</h1>
          <p style={{ color: "#7A5555", fontSize: "0.8rem" }}>
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all hover:scale-105"
          style={{ background: "linear-gradient(135deg,#FFD700,#FF8C00)", color: "#1A0000" }}
        >
          <Plus size={16} /> Log Meal
        </button>
      </div>

      {/* Calorie ring + remaining */}
      <div
        className="rounded-3xl p-6 mb-4 flex flex-col sm:flex-row items-center gap-6"
        style={{ background: "#1A0A0A", border: "1px solid rgba(255,215,0,0.1)" }}
      >
        <CalorieRing value={todayCal} goal={dailyGoal} />

        <div className="flex-1 flex flex-col gap-3 w-full">
          {/* Remaining / burned */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Remaining", value: remaining, color: "#22C55E" },
              { label: "Meals Logged", value: todayLog.length, color: "#FFD700", unit: "" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl p-3 text-center"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <p className="text-2xl font-black" style={{ color: stat.color }}>
                  {stat.label === "Remaining" ? `${remaining.toLocaleString()}` : stat.value}
                  {stat.label === "Remaining" && <span style={{ fontSize: "0.8rem" }}> kcal</span>}
                </p>
                <p style={{ color: "#7A5555", fontSize: "0.7rem" }}>{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Macros */}
          <div className="flex flex-col gap-2">
            <MacroBar label="Protein" value={macros.protein} max={150} color="#3B82F6" icon={<Beef size={13} />} />
            <MacroBar label="Carbs" value={macros.carbs} max={300} color="#FFD700" icon={<Wheat size={13} />} />
            <MacroBar label="Fat" value={macros.fat} max={80} color="#FF8C00" icon={<Droplet size={13} />} />
          </div>
        </div>
      </div>

      {/* Daily goal setter */}
      <div className="rounded-2xl p-4 mb-4 flex items-center gap-3"
        style={{ background: "#1A0A0A", border: "1px solid rgba(255,255,255,0.07)" }}>
        <Target size={20} color="#FFD700" />
        <span className="font-bold text-white text-sm flex-1">Daily Calorie Goal</span>
        {editGoal ? (
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              className="w-24 rounded-lg text-sm text-center font-bold outline-none"
              style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,215,0,0.3)", color: "#fff", padding: "0.3rem" }}
            />
            <button onClick={() => { setDailyGoal(Number(goalInput)); setEditGoal(false); }}
              className="px-3 py-1 rounded-lg text-xs font-bold"
              style={{ background: "#FFD700", color: "#1A0000" }}>Save</button>
          </div>
        ) : (
          <button onClick={() => setEditGoal(true)}
            className="text-sm font-bold px-3 py-1 rounded-lg"
            style={{ background: "rgba(255,215,0,0.1)", color: "#FFD700", border: "1px solid rgba(255,215,0,0.2)" }}>
            {dailyGoal.toLocaleString()} kcal ✏️
          </button>
        )}
      </div>

      {/* Today's log */}
      <h2 className="font-black text-white mb-3">Today&apos;s Log</h2>
      {todayLog.length === 0 ? (
        <div className="rounded-2xl p-8 text-center"
          style={{ background: "#1A0A0A", border: "1px dashed rgba(255,255,255,0.08)" }}>
          <span className="text-4xl block mb-2">🍽️</span>
          <p style={{ color: "#7A5555", fontSize: "0.9rem" }}>No meals logged today yet</p>
          <button onClick={() => setShowAddModal(true)}
            className="mt-3 px-4 py-2 rounded-xl text-sm font-bold"
            style={{ background: "rgba(255,215,0,0.1)", color: "#FFD700" }}>
            + Log your first meal
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {todayLog.map((entry) => (
            <div key={entry.id} className="rounded-xl p-3 flex items-center gap-3"
              style={{ background: "#1A0A0A", border: "1px solid rgba(255,255,255,0.06)" }}>
              <span className="text-2xl">{entry.dishEmoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-white font-bold text-sm truncate">{entry.dishName}</p>
                <p style={{ color: "#7A5555", fontSize: "0.7rem" }}>
                  {formatTime(entry.loggedAt)} · {entry.calories * entry.qty} kcal
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs px-2 py-0.5 rounded-full"
                  style={{ background: "rgba(255,215,0,0.1)", color: "#FFD700" }}>×{entry.qty}</span>
                <button onClick={() => removeEntry(entry.id)}
                  className="w-7 h-7 rounded-full flex items-center justify-center"
                  style={{ background: "rgba(204,0,0,0.12)", color: "#CC0000" }}>
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}

          {/* Total row */}
          <div className="rounded-xl p-3 flex justify-between items-center"
            style={{ background: "rgba(255,215,0,0.06)", border: "1px solid rgba(255,215,0,0.15)" }}>
            <span className="font-bold text-sm" style={{ color: "#FFD700" }}>
              <Flame size={14} className="inline mr-1" />Daily Total
            </span>
            <span className="font-black" style={{ color: "#FFD700" }}>{todayCal.toLocaleString()} kcal</span>
          </div>
        </div>
      )}

      {/* Add meal modal */}
      {showAddModal && (
        <div
          style={{
            position: "fixed", inset: 0, zIndex: 100,
            background: "rgba(0,0,0,0.85)",
            display: "flex", alignItems: "flex-end", justifyContent: "center",
            padding: "1rem",
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowAddModal(false); }}
        >
          <div className="w-full max-w-lg rounded-3xl p-6 animate-slide-up"
            style={{ background: "#1A0A0A", border: "1px solid rgba(255,215,0,0.15)" }}>
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-black text-white text-lg">Log a Meal</h3>
              <button onClick={() => setShowAddModal(false)} style={{ color: "#7A5555", background: "none", border: "none", cursor: "pointer", fontSize: "1.2rem" }}>✕</button>
            </div>

            <div className="mb-4">
              <label className="text-xs font-bold mb-2 block" style={{ color: "#7A5555" }}>Select Dish</label>
              <select
                value={selectedDishId}
                onChange={(e) => setSelectedDishId(e.target.value)}
                className="w-full rounded-xl px-4 py-3 text-sm font-semibold outline-none"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,215,0,0.2)", color: "#fff", fontFamily: "Poppins, sans-serif" }}
              >
                {dishes.map((d) => (
                  <option key={d.id} value={d.id} style={{ background: "#1A0A0A" }}>
                    {d.emoji} {d.name} — {d.calories} kcal
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-5">
              <label className="text-xs font-bold mb-2 block" style={{ color: "#7A5555" }}>Servings</label>
              <div className="flex items-center gap-3">
                <button onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg"
                  style={{ background: "rgba(255,255,255,0.07)", color: "#ccc", border: "1px solid rgba(255,255,255,0.1)" }}>−</button>
                <span className="text-2xl font-black text-white flex-1 text-center">{qty}</span>
                <button onClick={() => setQty(qty + 1)}
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg"
                  style={{ background: "#FFD700", color: "#1A0000" }}>+</button>
              </div>
              {(() => {
                const d = dishes.find((x) => x.id === selectedDishId)!;
                return (
                  <div className="mt-3 rounded-xl p-3 grid grid-cols-4 gap-2 text-center"
                    style={{ background: "rgba(255,255,255,0.03)" }}>
                    {[
                      { label: "Calories", value: `${d.calories * qty}`, unit: "kcal", color: "#FF8C00" },
                      { label: "Protein", value: `${d.nutrition.protein * qty}`, unit: "g", color: "#3B82F6" },
                      { label: "Carbs", value: `${d.nutrition.carbs * qty}`, unit: "g", color: "#FFD700" },
                      { label: "Fat", value: `${d.nutrition.fat * qty}`, unit: "g", color: "#F472B6" },
                    ].map((n) => (
                      <div key={n.label}>
                        <p className="text-sm font-black" style={{ color: n.color }}>{n.value}<span style={{ fontSize: "0.6rem" }}>{n.unit}</span></p>
                        <p style={{ color: "#555", fontSize: "0.6rem" }}>{n.label}</p>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

            <button
              onClick={handleLog}
              className="w-full py-3.5 rounded-2xl font-black text-base"
              style={{ background: "linear-gradient(135deg,#FFD700,#FF8C00)", color: "#1A0000" }}
            >
              ✅ Log Meal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
