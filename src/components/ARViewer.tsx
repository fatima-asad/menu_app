"use client";

/**
 * ARViewer — Embeds Google's <model-viewer> web component for WebXR AR.
 * Uses a ref + dangerouslySetInnerHTML pattern to avoid TypeScript JSX issues
 * with the custom element.
 */

import { useEffect, useRef } from "react";

type Props = {
  category: "spicy" | "sweet" | "fastfood" | "healthy";
  dishName: string;
  modelUrl?: string;
  onClose: () => void;
};

// Pre-generated GLB models mapping for MenuVerse items
const MODEL_URLS: Record<string, string> = {
  "Volcano Burger": "https://modelviewer.dev/shared-assets/models/Astronaut.glb",
  "Double Smash Burger": "https://modelviewer.dev/shared-assets/models/Astronaut.glb",
  "Honey Lava Chicken": "https://modelviewer.dev/shared-assets/models/RobotExpressive.glb",
  "Rainbow Unicorn Cake": "https://modelviewer.dev/shared-assets/models/Horse.glb",
  "Mega Pepperoni Pizza": "https://modelviewer.dev/shared-assets/models/glTF-Sample-Models/2.0/DamagedHelmet/glTF-Binary/DamagedHelmet.glb",
  "Crispy Taco Stack": "https://modelviewer.dev/shared-assets/models/NeilArmstrong.glb",
  "Avocado Power Bowl": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Avocado/glTF-Binary/Avocado.glb",
  "Mango Smoothie Bowl": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/WaterBottle/glTF-Binary/WaterBottle.glb",
  "Dragon Fire Ramen": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Duck/glTF-Binary/Duck.glb",
  "Galaxy Donut Box": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Buggy/glTF-Binary/Buggy.glb",
  "Caramel Latte Waffles": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Corset/glTF-Binary/Corset.glb",
  "Green Warrior Wrap": "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/BoomBox/glTF-Binary/BoomBox.glb"
};

export default function ARViewer({ category, dishName, modelUrl, onClose }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load model-viewer script
    const existing = document.querySelector(
      'script[src*="model-viewer"]'
    );
    if (!existing) {
      const script = document.createElement("script");
      script.type = "module";
      script.src =
        "https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js";
      document.head.appendChild(script);
    }

    // Inject model-viewer element via innerHTML (avoids TS JSX type issues)
    if (containerRef.current) {
      const src = modelUrl || MODEL_URLS[dishName] || "https://modelviewer.dev/shared-assets/models/Astronaut.glb";
      containerRef.current.innerHTML = `
        <model-viewer
          src="${src}"
          alt="3D model of ${dishName}"
          ar
          ar-modes="webxr scene-viewer quick-look"
          camera-controls
          auto-rotate
          shadow-intensity="1"
          style="width:100%;height:100%;min-height:360px;"
        ></model-viewer>
      `;
    }
  }, [category, dishName, modelUrl]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.92)",
        zIndex: 200,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      {/* Header */}
      <div
        style={{
          width: "100%",
          maxWidth: 480,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1rem",
        }}
      >
        <div>
          <p style={{ color: "#FFD700", fontWeight: 800, fontSize: "1.1rem" }}>
            📱 AR View
          </p>
          <p style={{ color: "#7A5555", fontSize: "0.75rem" }}>{dishName}</p>
        </div>
        <button
          onClick={onClose}
          style={{
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.15)",
            color: "#fff",
            borderRadius: "0.75rem",
            padding: "0.5rem 1rem",
            fontWeight: 700,
            cursor: "pointer",
            fontFamily: "Poppins, sans-serif",
          }}
        >
          ✕ Close
        </button>
      </div>

      {/* model-viewer container */}
      <div
        ref={containerRef}
        style={{
          width: "100%",
          maxWidth: 480,
          flex: 1,
          maxHeight: 480,
          borderRadius: "1.5rem",
          overflow: "hidden",
          background: "rgba(26,10,10,0.95)",
          border: "1px solid rgba(255,215,0,0.15)",
        }}
      />

      <div style={{ marginTop: "1rem", textAlign: "center" }}>
        <p style={{ color: "#7A5555", fontSize: "0.75rem" }}>
          Tap the AR icon inside the viewer to place on your table
        </p>
        <p style={{ color: "#555", fontSize: "0.65rem", marginTop: "0.25rem" }}>
          Requires WebXR (Chrome/Android) or Quick Look (Safari/iOS)
        </p>
      </div>
    </div>
  );
}
