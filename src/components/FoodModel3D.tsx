"use client";

/**
 * FoodModel3D — Procedural Three.js dish scene using React Three Fiber.
 * No external GLB assets needed; each dish category gets unique geometry.
 */

import { useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, ContactShadows, RoundedBox, useGLTF } from "@react-three/drei";
import * as THREE from "three";

type Category = "spicy" | "sweet" | "fastfood" | "healthy";

// ─── Per-category color palette ──────────────────────────────────────────────
const palette: Record<Category, { primary: string; secondary: string; accent: string }> = {
  spicy:    { primary: "#CC0000", secondary: "#FF6030", accent: "#FFD700" },
  sweet:    { primary: "#FF69B4", secondary: "#FF9FD4", accent: "#FFECF5" },
  fastfood: { primary: "#FF8C00", secondary: "#FFB840", accent: "#FFF4CC" },
  healthy:  { primary: "#22C55E", secondary: "#86EFAC", accent: "#F0FDF4" },
};

// ─── Table surface ────────────────────────────────────────────────────────────
function Table() {
  return (
    <group position={[0, -1.05, 0]}>
      {/* Table top */}
      <mesh receiveShadow>
        <cylinderGeometry args={[2.2, 2.2, 0.12, 64]} />
        <meshStandardMaterial color="#2A1A0A" roughness={0.4} metalness={0.1} />
      </mesh>
      {/* Rim */}
      <mesh position={[0, -0.06, 0]}>
        <torusGeometry args={[2.2, 0.04, 16, 64]} />
        <meshStandardMaterial color="#FFD700" roughness={0.3} metalness={0.6} />
      </mesh>
      {/* Plate */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[0.85, 0.85, 0.06, 64]} />
        <meshStandardMaterial color="#FAF0E6" roughness={0.2} metalness={0.1} />
      </mesh>
      {/* Plate rim */}
      <mesh position={[0, 0.1, 0]}>
        <torusGeometry args={[0.85, 0.03, 12, 64]} />
        <meshStandardMaterial color="#E8D5C0" roughness={0.3} />
      </mesh>
    </group>
  );
}

// ─── Floating particles ───────────────────────────────────────────────────────
function Particle({ color, index }: { color: string; index: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const speed = 0.4 + index * 0.15;
  const radius = 0.9 + index * 0.35;
  const y = -0.3 + index * 0.2;

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * speed + index * 1.2;
    ref.current.position.x = Math.cos(t) * radius;
    ref.current.position.z = Math.sin(t) * radius;
    ref.current.position.y = y + Math.sin(clock.getElapsedTime() * 1.5 + index) * 0.08;
    ref.current.rotation.x += 0.02;
    ref.current.rotation.y += 0.015;
  });

  return (
    <mesh ref={ref} castShadow>
      <dodecahedronGeometry args={[0.04 + (index % 3) * 0.02, 0]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} roughness={0.2} />
    </mesh>
  );
}

// ─── External GLB Loader ──────────────────────────────────────────────────────
function ExternalModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const group = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.rotation.y = clock.getElapsedTime() * 0.4;
    group.current.position.y = Math.sin(clock.getElapsedTime() * 1.2) * 0.06 - 0.1;
  });

  return (
    <primitive 
      ref={group}
      object={scene} 
      scale={2.5} 
      position={[0, -0.6, 0]} 
      castShadow 
    />
  );
}

// ─── Dish Models ──────────────────────────────────────────────────────────────
function BurgerModel({ colors }: { colors: typeof palette.spicy }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.rotation.y = clock.getElapsedTime() * 0.4;
    group.current.position.y = Math.sin(clock.getElapsedTime() * 1.2) * 0.06 - 0.88;
  });
  return (
    <group ref={group}>
      {/* Bottom bun */}
      <mesh castShadow position={[0, 0, 0]}>
        <cylinderGeometry args={[0.45, 0.5, 0.18, 32]} />
        <meshStandardMaterial color="#C8860A" roughness={0.7} />
      </mesh>
      {/* Patty */}
      <mesh castShadow position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.43, 0.43, 0.1, 32]} />
        <meshStandardMaterial color="#5C2A00" roughness={0.9} />
      </mesh>
      {/* Cheese */}
      <mesh castShadow position={[0, 0.21, 0]}>
        <cylinderGeometry args={[0.47, 0.47, 0.04, 32]} />
        <meshStandardMaterial color="#FFD700" roughness={0.5} />
      </mesh>
      {/* Salad */}
      <mesh castShadow position={[0, 0.26, 0]}>
        <cylinderGeometry args={[0.46, 0.46, 0.04, 32]} />
        <meshStandardMaterial color="#22C55E" roughness={0.8} />
      </mesh>
      {/* Top bun */}
      <mesh castShadow position={[0, 0.36, 0]}>
        <sphereGeometry args={[0.45, 32, 16, 0, Math.PI * 2, 0, Math.PI / 1.8]} />
        <meshStandardMaterial color="#D4900A" roughness={0.6} />
      </mesh>
      {/* Sesame seeds */}
      {[0, 1.2, 2.4, 3.6, 4.8].map((a, i) => (
        <mesh key={i} castShadow position={[Math.cos(a) * 0.22, 0.56, Math.sin(a) * 0.22]}>
          <sphereGeometry args={[0.03, 8, 8]} />
          <meshStandardMaterial color="#FAF0E6" roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function CakeModel({ colors }: { colors: typeof palette.sweet }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.rotation.y = clock.getElapsedTime() * 0.35;
    group.current.position.y = Math.sin(clock.getElapsedTime() * 1.0) * 0.06 - 0.88;
  });
  const layers = [colors.primary, colors.secondary, "#FF8C00", colors.accent, "#9B59B6", "#3498DB"];
  return (
    <group ref={group}>
      {layers.map((c, i) => (
        <mesh key={i} castShadow position={[0, i * 0.1, 0]}>
          <cylinderGeometry args={[0.45 - i * 0.02, 0.45 - i * 0.02, 0.1, 32]} />
          <meshStandardMaterial color={c} roughness={0.3} />
        </mesh>
      ))}
      {/* Frosting swirl */}
      <mesh castShadow position={[0, 0.62, 0]}>
        <coneGeometry args={[0.35, 0.25, 32]} />
        <meshStandardMaterial color="white" roughness={0.2} />
      </mesh>
      {/* Cherry */}
      <mesh castShadow position={[0, 0.88, 0]}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshStandardMaterial color="#CC0000" roughness={0.2} metalness={0.2} />
      </mesh>
    </group>
  );
}

function PizzaModel({ colors }: { colors: typeof palette.fastfood }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.rotation.y = clock.getElapsedTime() * 0.3;
    group.current.position.y = Math.sin(clock.getElapsedTime() * 0.9) * 0.06 - 0.9;
  });
  return (
    <group ref={group}>
      {/* Base */}
      <mesh castShadow position={[0, 0, 0]}>
        <cylinderGeometry args={[0.6, 0.6, 0.06, 32]} />
        <meshStandardMaterial color="#D4900A" roughness={0.7} />
      </mesh>
      {/* Sauce */}
      <mesh castShadow position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.52, 0.52, 0.02, 32]} />
        <meshStandardMaterial color="#CC2200" roughness={0.6} />
      </mesh>
      {/* Cheese */}
      <mesh castShadow position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.02, 32]} />
        <meshStandardMaterial color="#FFD700" roughness={0.5} />
      </mesh>
      {/* Pepperoni */}
      {[0, 60, 120, 180, 240, 300].map((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        return (
          <mesh key={i} castShadow position={[Math.cos(rad) * 0.3, 0.09, Math.sin(rad) * 0.3]}>
            <cylinderGeometry args={[0.08, 0.08, 0.02, 16]} />
            <meshStandardMaterial color="#8B0000" roughness={0.6} />
          </mesh>
        );
      })}
    </group>
  );
}

function SaladModel({ colors }: { colors: typeof palette.healthy }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.rotation.y = clock.getElapsedTime() * 0.4;
    group.current.position.y = Math.sin(clock.getElapsedTime() * 1.1) * 0.06 - 0.9;
  });
  return (
    <group ref={group}>
      {/* Bowl */}
      <mesh castShadow>
        <sphereGeometry args={[0.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#FAF0E6" roughness={0.3} side={THREE.DoubleSide} />
      </mesh>
      {/* Leaves */}
      {[0, 72, 144, 216, 288].map((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        return (
          <mesh key={i} castShadow position={[Math.cos(rad) * 0.22, 0.1, Math.sin(rad) * 0.22]}>
            <sphereGeometry args={[0.14, 8, 8]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#16A34A" : "#22C55E"} roughness={0.8} />
          </mesh>
        );
      })}
      {/* Cherry tomatoes */}
      {[36, 108, 180, 252, 324].map((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        return (
          <mesh key={i} castShadow position={[Math.cos(rad) * 0.28, 0.18, Math.sin(rad) * 0.28]}>
            <sphereGeometry args={[0.06, 12, 12]} />
            <meshStandardMaterial color="#FF4444" roughness={0.3} metalness={0.1} />
          </mesh>
        );
      })}
      {/* Avocado */}
      <mesh castShadow position={[0, 0.22, 0]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#6BB33A" roughness={0.7} />
      </mesh>
    </group>
  );
}

// ─── Scene ────────────────────────────────────────────────────────────────────
function Scene({ category, modelUrl }: { category: Category; modelUrl?: string }) {
  const colors = palette[category];

  // Pick model by category consistently
  const Model =
    category === "spicy" ? BurgerModel :
    category === "sweet" ? CakeModel :
    category === "fastfood" ? PizzaModel :
    SaladModel;

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 6, 3]} intensity={1.2} castShadow />
      <pointLight position={[-2, 3, -2]} intensity={0.5} color={colors.primary} />
      <pointLight position={[2, 1, 2]} intensity={0.3} color={colors.secondary} />

      <Environment preset="city" />
      
      {!modelUrl && <Table />}
      
      {modelUrl ? (
        <Suspense fallback={null}>
          <ExternalModel url={modelUrl} />
        </Suspense>
      ) : (
        <Model colors={colors} />
      )}

      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Particle key={i} color={i % 2 === 0 ? colors.primary : colors.accent} index={i} />
      ))}

      <ContactShadows position={[0, -1.1, 0]} opacity={0.6} scale={4} blur={2} far={2} />
    </>
  );
}

// ─── Public component ─────────────────────────────────────────────────────────
type Props = {
  category: Category;
  modelUrl?: string;
  height?: number;
  className?: string;
};

export default function FoodModel3D({ category, modelUrl, height = 380, className = "" }: Props) {
  return (
    <div
      style={{ width: "100%", height, borderRadius: "1.5rem", overflow: "hidden" }}
      className={className}
    >
      <Canvas
        camera={{ position: [0, 1.2, 3.2], fov: 42 }}
        shadows
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        <Suspense fallback={null}>
          <Scene category={category} modelUrl={modelUrl} />
          <OrbitControls
            enablePan={false}
            minPolarAngle={0.3}
            maxPolarAngle={Math.PI / 2.1}
            minDistance={2}
            maxDistance={5}
            autoRotate
            autoRotateSpeed={1.2}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
