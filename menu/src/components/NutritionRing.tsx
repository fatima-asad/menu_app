"use client";

import { useMemo } from "react";

type Props = {
  value: number;     // current calories
  goal: number;      // daily goal
  size?: number;
  strokeWidth?: number;
};

export default function NutritionRing({ value, goal, size = 160, strokeWidth = 14 }: Props) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(value / goal, 1);
  const offset = circumference - pct * circumference;

  const color = pct < 0.5 ? "#22C55E" : pct < 0.85 ? "#FFD700" : "#CC0000";
  const label = pct < 0.5 ? "On Track" : pct < 0.85 ? "Good" : pct < 1 ? "Almost Full" : "Goal Reached!";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "0.5rem",
      }}
    >
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        {/* Background ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={strokeWidth}
        />
        {/* Progress ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.8s ease, stroke 0.6s ease" }}
        />
      </svg>

      {/* Centre label (counter-rotate) */}
      <div
        style={{
          position: "absolute",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: size,
          height: size,
        }}
      >
        <span style={{ fontSize: "1.6rem", fontWeight: 900, color, lineHeight: 1 }}>
          {value.toLocaleString()}
        </span>
        <span style={{ fontSize: "0.65rem", color: "#7A5555", marginTop: "0.15rem" }}>kcal</span>
        <span style={{ fontSize: "0.6rem", color, fontWeight: 700, marginTop: "0.25rem" }}>
          {label}
        </span>
      </div>
    </div>
  );
}
