"use client";

import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import World, { WorldMenu } from "../components/World";

export default function HomePage() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [nightMode, setNightMode] = useState(false);

  return (
    <main
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100dvh",
        overflow: "hidden",
        background: "#c8d9d0",
      }}
    >
      <Canvas
        shadows
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
        }}
        style={{
          width: "100%",
          height: "100%",
          display: "block",
        }}
        camera={{
          position: [42, 39, 47],
          fov: 45,
          near: 0.1,
          far: 200,
        }}
      >
        <color attach="background" args={["#c8d9d0"]} />
        <ambientLight intensity={nightMode ? 0.35 : 1.1} />
        <directionalLight
          position={[15, 25, 10]}
          intensity={nightMode ? 0.6 : 2}
          castShadow
        />
        <World
          activeId={activeId}
          onSelect={setActiveId}
          nightMode={nightMode}
        />
        <OrbitControls
          makeDefault
          enableDamping
          minDistance={15}
          maxDistance={85}
          maxPolarAngle={Math.PI / 2.05}
        />
      </Canvas>

      {/* Keep navigation in the page viewport, outside the moving 3D scene. */}
      <WorldMenu
        activeId={activeId}
        onSelect={setActiveId}
        nightMode={nightMode}
        onToggleNight={() => setNightMode((current) => !current)}
      />
    </main>
  );
}
