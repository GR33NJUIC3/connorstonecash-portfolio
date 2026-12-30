
"use client";

import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import World from "../components/World";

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
      }}
    >
      <Canvas
        shadows
        style={{ width: "100%", height: "100%", display: "block" }}
        camera={{
          position: [32, 30, 36],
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
          onToggleNight={() =>
            setNightMode((current) => !current)
          }
        />

        <OrbitControls
          makeDefault
          enableDamping
          minDistance={15}
          maxDistance={75}
          maxPolarAngle={Math.PI / 2.05}
        />
      </Canvas>
    </main>
  );
}
