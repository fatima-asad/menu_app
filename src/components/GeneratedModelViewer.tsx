"use client";

/**
 * GeneratedModelViewer — Displays AI-generated 3D models on a table.
 * Supports OBJ files loaded via Three.js OBJLoader and GLB via useGLTF.
 * Used in the AI Studio page to show 3DAI Studio-generated food models.
 */

import { useRef, useState, useEffect, Suspense } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  Environment,
  ContactShadows,
  Center,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";

/* ───────────────────── Table ───────────────────── */
function Table() {
  return (
    <group position={[0, -1.05, 0]}>
      <mesh receiveShadow>
        <cylinderGeometry args={[2.2, 2.2, 0.12, 64]} />
        <meshStandardMaterial color="#2A1A0A" roughness={0.4} metalness={0.1} />
      </mesh>
      <mesh position={[0, -0.06, 0]}>
        <torusGeometry args={[2.2, 0.04, 16, 64]} />
        <meshStandardMaterial
          color="#FFD700"
          roughness={0.3}
          metalness={0.6}
        />
      </mesh>
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[0.85, 0.85, 0.06, 64]} />
        <meshStandardMaterial color="#FAF0E6" roughness={0.2} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <torusGeometry args={[0.85, 0.03, 12, 64]} />
        <meshStandardMaterial color="#E8D5C0" roughness={0.3} />
      </mesh>
    </group>
  );
}

/* ───────────────────── OBJ Model ───────────────── */
function OBJModel({ url }: { url: string }) {
  const obj = useLoader(OBJLoader, url);
  const group = useRef<THREE.Group>(null);

  useEffect(() => {
    if (!obj) return;

    // Auto-center and scale the model
    const box = new THREE.Box3().setFromObject(obj);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = 1.2 / maxDim;

    obj.scale.setScalar(scale);
    obj.position.set(
      -center.x * scale,
      -center.y * scale + 0.6 * scale * maxDim - 0.88,
      -center.z * scale
    );

    // Apply a nice food-like material to all meshes
    obj.traverse((child: any) => {
      if (child.isMesh) {
        child.castShadow = true;
        if (!child.material?.map) {
          child.material = new THREE.MeshStandardMaterial({
            color: "#D4900A",
            roughness: 0.6,
            metalness: 0.1,
          });
        }
      }
    });
  }, [obj]);

  useFrame(({ clock }) => {
    if (group.current) {
      group.current.rotation.y = clock.getElapsedTime() * 0.4;
      group.current.position.y =
        Math.sin(clock.getElapsedTime() * 1.2) * 0.04;
    }
  });

  return (
    <group ref={group}>
      <primitive object={obj} />
    </group>
  );
}

/* ───────────────────── GLB Model ───────────────── */
function GLBModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const group = useRef<THREE.Group>(null);

  useEffect(() => {
    if (!scene) return;
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = 1.2 / maxDim;

    scene.scale.setScalar(scale);
    scene.position.set(
      -center.x * scale,
      -center.y * scale + 0.6 * scale * maxDim - 0.88,
      -center.z * scale
    );

    scene.traverse((child: any) => {
      if (child.isMesh) child.castShadow = true;
    });
  }, [scene]);

  useFrame(({ clock }) => {
    if (group.current) {
      group.current.rotation.y = clock.getElapsedTime() * 0.4;
      group.current.position.y =
        Math.sin(clock.getElapsedTime() * 1.2) * 0.04;
    }
  });

  return (
    <group ref={group}>
      <primitive object={scene} />
    </group>
  );
}

/* ───────────────────── Particles ────────────────── */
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
    ref.current.position.y =
      y + Math.sin(clock.getElapsedTime() * 1.5 + index) * 0.08;
    ref.current.rotation.x += 0.02;
    ref.current.rotation.y += 0.015;
  });

  return (
    <mesh ref={ref} castShadow>
      <dodecahedronGeometry args={[0.04 + (index % 3) * 0.02, 0]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.6}
        roughness={0.2}
      />
    </mesh>
  );
}

/* ───────────────────── Scene ───────────────────── */
function Scene({
  modelUrl,
  format,
}: {
  modelUrl: string;
  format: "obj" | "glb";
}) {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 6, 3]} intensity={1.2} castShadow />
      <pointLight position={[-2, 3, -2]} intensity={0.5} color="#FF8C00" />
      <pointLight position={[2, 1, 2]} intensity={0.3} color="#FFD700" />
      <Environment preset="city" />
      <Table />
      {format === "glb" ? (
        <GLBModel url={modelUrl} />
      ) : (
        <OBJModel url={modelUrl} />
      )}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Particle
          key={i}
          color={i % 2 === 0 ? "#FF8C00" : "#FFD700"}
          index={i}
        />
      ))}
      <ContactShadows
        position={[0, -1.1, 0]}
        opacity={0.6}
        scale={4}
        blur={2}
        far={2}
      />
    </>
  );
}

/* ───────────────────── Public Component ─────────── */
type Props = {
  modelUrl: string;
  format?: "obj" | "glb";
  height?: number;
  className?: string;
};

export default function GeneratedModelViewer({
  modelUrl,
  format = "glb",
  height = 450,
  className = "",
}: Props) {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div
        style={{ width: "100%", height, borderRadius: "1.5rem" }}
        className={`flex items-center justify-center ${className}`}
      >
        <div className="text-center">
          <span className="text-5xl block mb-3">⚠️</span>
          <p className="text-sm text-red-400 font-bold">
            Failed to load 3D model
          </p>
          <p className="text-xs text-gray-500 mt-1">
            The model file may be corrupted
          </p>
        </div>
      </div>
    );
  }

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
        onError={() => setError(true)}
      >
        <Suspense fallback={null}>
          <Scene modelUrl={modelUrl} format={format} />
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
