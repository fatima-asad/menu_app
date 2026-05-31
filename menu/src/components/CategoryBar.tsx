"use client";

import { categories } from "@/data/dishes";

type Props = {
  active: string;
  onChange: (id: string) => void;
};

export default function CategoryBar({ active, onChange }: Props) {
  return (
    <div className="scroll-x">
      <div className="flex gap-3 px-4 py-2" style={{ minWidth: "max-content" }}>
        {categories.map((cat) => {
          const isActive = active === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onChange(cat.id)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 active:scale-95 whitespace-nowrap"
              style={{
                background: isActive
                  ? "#FFD700"
                  : "rgba(255,255,255,0.06)",
                color: isActive ? "#1A0000" : "#ccc",
                border: isActive
                  ? "2px solid #FFD700"
                  : "2px solid rgba(255,255,255,0.08)",
                boxShadow: isActive
                  ? "0 0 20px rgba(255,215,0,0.35)"
                  : "none",
                transform: isActive ? "scale(1.05)" : "scale(1)",
              }}
            >
              <span className="text-base leading-none">{cat.emoji}</span>
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
