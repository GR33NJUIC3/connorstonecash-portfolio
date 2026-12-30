
"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { Info, Plane, Code2, FolderKanban } from "lucide-react";

type LocationId = "aviation" | "technology" | "projects" | "about";

type WorldProps = {
  activeId: string | null;
  onSelect: (id: string) => void;
  nightMode: boolean;
  onToggleNight: () => void;
};

const NightModeContext = createContext(false);

type InteractiveProps = {
  id: LocationId;
  position: [number, number, number];
  activeId: string | null;
  onSelect: (id: string) => void;
  children: ReactNode;
};

function Interactive({
  id,
  position,
  activeId,
  onSelect,
  children,
}: InteractiveProps) {
  const [hovered, setHovered] = useState(false);
  const active = hovered || activeId === id;

  return (
    <group position={position}>
      <group
        scale={active ? 1.04 : 1}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onSelect(id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        {children}
      </group>
      {active && (
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.5, 1.65, 48]} />
          <meshBasicMaterial color="#b1d0a6" transparent opacity={0.8} />
        </mesh>
      )}
    </group>
  );
}

function Tree({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.38, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.13, 0.76, 7]} />
        <meshStandardMaterial color="#76583d" />
      </mesh>
      <mesh position={[0, 0.95, 0]} castShadow>
        <coneGeometry args={[0.55, 1.2, 7]} />
        <meshStandardMaterial color="#416c4d" roughness={1} />
      </mesh>
      <mesh position={[0, 1.45, 0]} castShadow>
        <coneGeometry args={[0.37, 0.9, 7]} />
        <meshStandardMaterial color="#608660" roughness={1} />
      </mesh>
    </group>
  );
}

function Building({
  width,
  depth,
  height,
  color,
  seed = 0,
}: {
  width: number;
  depth: number;
  height: number;
  color: string;
  seed?: number;
}) {
  const nightMode = useContext(NightModeContext);
  const floors = Math.max(2, Math.floor(height / 0.65));
  const frontCount = Math.max(2, Math.floor(width / 0.55));
  const sideCount = Math.max(2, Math.floor(depth / 0.6));

  return (
    <group>
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <boxGeometry args={[width + 0.3, 0.24, depth + 0.3]} />
        <meshStandardMaterial color="#a4aea1" />
      </mesh>

      <mesh position={[0, height / 2 + 0.24, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>

      <mesh position={[0, height + 0.33, 0]} castShadow>
        <boxGeometry args={[width + 0.16, 0.18, depth + 0.16]} />
        <meshStandardMaterial color="#4a6054" />
      </mesh>

      {Array.from({ length: frontCount }).map((_, i) => {
        const x = ((i + 1) / (frontCount + 1)) * width - width / 2;

        return Array.from({ length: floors }).map((_, floor) => (
          <mesh
            key={`front-${i}-${floor}`}
            position={[x, 0.4 + floor * 0.62, depth / 2 + 0.015]}
          >
            <boxGeometry args={[0.22, 0.3, 0.025]} />
            <meshStandardMaterial
              color={nightMode ? (seed % 2 === 0 ? "#ffe8a8" : "#a8d8e8") : (seed % 3 === 0 ? "#b4d5d1" : "#87aaa5")}
              emissive={nightMode ? (seed % 2 === 0 ? "#ffc95c" : "#68bde8") : "#547d78"}
              emissiveIntensity={nightMode ? 2.8 : 0.15}
              roughness={0.3}
            />
          </mesh>
        ));
      })}

      {Array.from({ length: sideCount }).map((_, i) => {
        const z = ((i + 1) / (sideCount + 1)) * depth - depth / 2;

        return Array.from({ length: floors }).map((_, floor) => (
          <mesh
            key={`side-${i}-${floor}`}
            position={[width / 2 + 0.015, 0.4 + floor * 0.62, z]}
          >
            <boxGeometry args={[0.025, 0.3, 0.22]} />
            <meshStandardMaterial color={nightMode ? "#ffe5a3" : "#87aaa5"} emissive={nightMode ? "#ffd36a" : "#547d78"} emissiveIntensity={nightMode ? 2.8 : 0.08} roughness={0.3} />
          </mesh>
        ));
      })}

      {/* Left-facing windows: all four building faces have windows. */}
      {Array.from({ length: sideCount }).map((_, i) => {
        const z = ((i + 1) / (sideCount + 1)) * depth - depth / 2;
        return Array.from({ length: floors }).map((_, floor) => (
          <mesh
            key={`left-${i}-${floor}`}
            position={[-width / 2 - 0.015, 0.4 + floor * 0.62, z]}
          >
            <boxGeometry args={[0.025, 0.3, 0.22]} />
            <meshStandardMaterial
              color={nightMode ? (seed % 2 === 0 ? "#ffe8a8" : "#a8d8e8") : (seed % 3 === 0 ? "#b4d5d1" : "#87aaa5")}
              emissive={nightMode ? (seed % 2 === 0 ? "#ffc95c" : "#68bde8") : "#547d78"}
              emissiveIntensity={nightMode ? 2.8 : 0.15}
              roughness={0.3}
            />
          </mesh>
        ));
      })}

      {/* Rear-facing windows */}
      {Array.from({ length: frontCount }).map((_, i) => {
        const x = ((i + 1) / (frontCount + 1)) * width - width / 2;
        return Array.from({ length: floors }).map((_, floor) => (
          <mesh
            key={`rear-${i}-${floor}`}
            position={[x, 0.4 + floor * 0.62, -depth / 2 - 0.015]}
          >
            <boxGeometry args={[0.22, 0.3, 0.025]} />
            <meshStandardMaterial
              color={nightMode ? (seed % 2 === 0 ? "#ffe8a8" : "#a8d8e8") : (seed % 3 === 0 ? "#b4d5d1" : "#87aaa5")}
              emissive={nightMode ? (seed % 2 === 0 ? "#ffc95c" : "#68bde8") : "#547d78"}
              emissiveIntensity={nightMode ? 2.8 : 0.15}
              roughness={0.3}
            />
          </mesh>
        ));
      })}

      {height > 2.5 && (
        <mesh position={[0, height + 0.49, 0]} castShadow>
          <boxGeometry args={[width * 0.35, 0.25, depth * 0.3]} />
          <meshStandardMaterial color="#69796d" />
        </mesh>
      )}
    </group>
  );
}

// Interior connector roads follow the marked blue routes and stay clear of buildings.
const leftConnector: [number, number, number][] = [
  [-14.5, 0.05, -20],
  [-14.5, 0.05, -16],
  [-14.5, 0.05, -12],
  [-14.5, 0.05, -8],
  [-14.5, 0.05, -4],
  [-14.5, 0.05, 0],
  [-14.5, 0.05, 4],
  [-14.5, 0.05, 8],
  [-14.5, 0.05, 12],
  [-14.5, 0.05, 16],
  [-14.5, 0.05, 20],
];

const rightConnector: [number, number, number][] = [
  [11.5, 0.05, 20],
  [11.5, 0.05, 16],
  [11.5, 0.05, 12],
  [11.5, 0.05, 8],
  [11.5, 0.05, 4],
  [11.5, 0.05, 0],
  [11.5, 0.05, -4],
  [11.5, 0.05, -8],
  [11.5, 0.05, -12],
  [11.5, 0.05, -16],
  [11.5, 0.05, -20],
];


function BaseballPark() {
  const nightMode = useContext(NightModeContext);
  const grass = nightMode ? "#28563a" : "#4f874b";
  const grassAlt = nightMode ? "#326541" : "#5d9654";
  const dirt = nightMode ? "#79503b" : "#bd8055";
  const concrete = nightMode ? "#424b49" : "#b7b8ad";
  const brick = nightMode ? "#492f2b" : "#9a5140";
  const seatColors = ["#244f88", "#244f88", "#c7c4b6", "#244f88", "#9f3835"];

  // Coordinate convention: local z is the direction from home plate toward center field.
  // The field is a baseball fan/wedge, not a rectangular playing surface.
  const outfieldShape = new THREE.Shape();
  outfieldShape.moveTo(-0.52, -2.55); // third-base-side foul territory near home
  outfieldShape.lineTo(-3.12, 0.76);  // left-field foul pole aligned with third-base line
  outfieldShape.quadraticCurveTo(-3.55, 3.55, 0.0, 4.18); // curved center-field fence
  outfieldShape.quadraticCurveTo(3.38, 3.5, 3.12, 0.76);  // right-field foul pole aligned with first-base line
  outfieldShape.lineTo(0.52, -2.55); // first-base-side foul territory
  outfieldShape.closePath();

  // The infield is a real square rotated 45 degrees: home, first, second, third.
  const infieldDirt = new THREE.Shape();
  infieldDirt.moveTo(0, -2.38);        // home plate
  infieldDirt.lineTo(1.02, -1.36);     // first base
  infieldDirt.lineTo(0, -0.34);        // second base
  infieldDirt.lineTo(-1.02, -1.36);    // third base
  infieldDirt.closePath();

  const infieldGrass = new THREE.Shape();
  infieldGrass.moveTo(0, -2.08);
  infieldGrass.lineTo(0.73, -1.36);
  infieldGrass.lineTo(0, -0.63);
  infieldGrass.lineTo(-0.73, -1.36);
  infieldGrass.closePath();

  // Curved outfield wall segments follow two quadratic curves from the foul poles to center field.
  const wallSegments = Array.from({ length: 18 }, (_, i) => {
    const t0 = i / 18;
    const t1 = (i + 1) / 18;
    const point = (t: number, side: number) => {
      const x0 = side * 3.12;
      const z0 = -0.76;
      const cx = side * 3.42;
      const cz = -3.65;
      const x1 = 0;
      const z1 = -4.18;
      const u = 1 - t;
      return {
        x: u * u * x0 + 2 * u * t * cx + t * t * x1,
        z: u * u * z0 + 2 * u * t * cz + t * t * z1,
      };
    };
    const side = i < 9 ? -1 : 1;
    const localT0 = i < 9 ? t0 * 2 : (t0 - 0.5) * 2;
    const localT1 = i < 9 ? t1 * 2 : (t1 - 0.5) * 2;
    const a = point(localT0, side);
    const b = point(localT1, side);
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const leftField = side === -1 && i < 5;
    return {
      x: (a.x + b.x) / 2,
      z: (a.z + b.z) / 2,
      length: Math.sqrt(dx * dx + dz * dz) + 0.035,
      rotation: Math.atan2(dx, dz),
      height: leftField ? 0.92 : (i > 13 ? 0.39 : 0.48),
      leftField,
    };
  });

  // A tapered, curved seating bowl: stands follow the foul lines and outfield arc.
  const sideSeatRows = Array.from({ length: 9 }, (_, row) => row);
  const outfieldSeatRows = Array.from({ length: 5 }, (_, row) => row);
  const outfieldSeats = Array.from({ length: 15 }, (_, i) => i);

  return (
    <group position={[-18.8, 0.06, 12.25]}>
      {/* Compact city-block footprint, with the open fan-shaped playing field exposed */}
      <mesh position={[0, 0.015, 0.15]} receiveShadow>
        <boxGeometry args={[7.7, 0.12, 8.9]} />
        <meshStandardMaterial color={nightMode ? "#303735" : "#8c958b"} roughness={0.95} />
      </mesh>

      {/* Ballpark visitor parking replaces the grass strip in front of the street-facing facade. */}
      <group position={[0, 0, 6.25]}>
        <mesh position={[0, 0.055, 0]} receiveShadow>
          <boxGeometry args={[7.25, 0.09, 2.35]} />
          <meshStandardMaterial color={nightMode ? "#515a55" : "#777f78"} roughness={1} />
        </mesh>
        {/* Parking bay dividers */}
        {Array.from({ length: 9 }, (_, i) => i).map((i) => (
          <mesh key={`ballpark-parking-line-${i}`} position={[-3.2 + i * 0.8, 0.108, 0]}>
            <boxGeometry args={[0.025, 0.012, 1.95]} />
            <meshStandardMaterial color="#f4edcf" />
          </mesh>
        ))}
        {/* Compact cars parked facing the ballpark */}
        {[
          { x: -2.75, color: "#e7e0cb" },
          { x: -1.15, color: "#3f5965" },
          { x: 0.45, color: "#c6d3cb" },
          { x: 2.05, color: "#b84a3d" },
        ].map((car, i) => (
          <group key={`ballpark-parked-car-${i}`} position={[car.x, 0.12, 0.05]}>
            <mesh position={[0, 0.14, 0]} castShadow>
              <boxGeometry args={[0.48, 0.23, 0.78]} />
              <meshStandardMaterial color={car.color} roughness={0.65} />
            </mesh>
            <mesh position={[0, 0.28, -0.04]}>
              <boxGeometry args={[0.34, 0.13, 0.37]} />
              <meshStandardMaterial color="#9bb5bb" roughness={0.3} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Only the street-facing brick facade is continuous; no rectangular soccer-stadium walls */}
      <mesh position={[0, 0.48, 4.08]} castShadow receiveShadow>
        <boxGeometry args={[7.05, 0.82, 0.28]} />
        <meshStandardMaterial color={brick} roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.91, 4.08]}>
        <boxGeometry args={[7.12, 0.08, 0.34]} />
        <meshStandardMaterial color={nightMode ? "#272f2a" : "#3f493e"} />
      </mesh>
      {Array.from({ length: 9 }, (_, i) => i).map((i) => (
        <group key={`urban-facade-bay-${i}`} position={[-3.0 + i * 0.75, 0, 4.235]}>
          <mesh position={[0, 0.49, 0]}>
            <boxGeometry args={[0.055, 0.72, 0.035]} />
            <meshStandardMaterial color={nightMode ? "#6b4b3c" : "#c28a68"} />
          </mesh>
          <mesh position={[0, 0.53, -0.025]}>
            <boxGeometry args={[0.27, 0.32, 0.035]} />
            <meshStandardMaterial color={nightMode ? "#f6d995" : "#617b7a"} emissive={nightMode ? "#ffbd5c" : "#000000"} emissiveIntensity={nightMode ? 1.25 : 0} />
          </mesh>
        </group>
      ))}

      {/* Actual fan-shaped playing surface; the foul lines diverge from home plate */}
      <mesh position={[0, 0.145, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <shapeGeometry args={[outfieldShape]} />
        <meshStandardMaterial color={grass} roughness={1} side={THREE.DoubleSide} />
      </mesh>

      {/* Alternating tapered mowing bands contained inside the outfield fan */}
      {[
        { y: 1.35, w0: 5.8, w1: 5.45 },
        { y: 1.85, w0: 5.45, w1: 4.9 },
        { y: 2.35, w0: 4.9, w1: 4.05 },
        { y: 2.85, w0: 4.05, w1: 3.0 },
        { y: 3.35, w0: 3.0, w1: 1.95 },
        { y: 3.78, w0: 1.95, w1: 0.9 },
      ].map((band, i) => {
        const shape = new THREE.Shape();
        shape.moveTo(-band.w0 / 2, band.y);
        shape.lineTo(band.w0 / 2, band.y);
        shape.lineTo(band.w1 / 2, band.y + 0.43);
        shape.lineTo(-band.w1 / 2, band.y + 0.43);
        shape.closePath();
        return (
          <mesh key={`fan-mow-band-${i}`} position={[0, 0.158, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <shapeGeometry args={[shape]} />
            <meshStandardMaterial color={i % 2 ? grassAlt : grass} roughness={1} side={THREE.DoubleSide} />
          </mesh>
        );
      })}

      {/* Clay warning track follows the outfield arc instead of forming a rectangular border */}
      {wallSegments.map((w, i) => (
        <group key={`warning-track-arc-${i}`} position={[w.x, 0.18, w.z]} rotation={[0, w.rotation, 0]}>
          <mesh>
            <boxGeometry args={[0.27, 0.025, w.length + 0.06]} />
            <meshStandardMaterial color={nightMode ? "#76523e" : "#b7835b"} roughness={1} />
          </mesh>
        </group>
      ))}

      {/* Curved outfield wall; tall asymmetrical left-field wall evokes an old urban MLB park */}
      {wallSegments.map((w, i) => (
        <group key={`curved-outfield-wall-${i}`} position={[w.x, 0.18, w.z]} rotation={[0, w.rotation, 0]}>
          <mesh position={[0, w.height / 2, 0]} castShadow>
            <boxGeometry args={[0.13, w.height, w.length]} />
            <meshStandardMaterial color={w.leftField ? (nightMode ? "#174b36" : "#216343") : (nightMode ? "#234e3a" : "#2d6b48")} roughness={0.78} />
          </mesh>
          <mesh position={[0, w.height + 0.015, 0]}>
            <boxGeometry args={[0.16, 0.035, w.length + 0.035]} />
            <meshStandardMaterial color="#e2d8bc" />
          </mesh>
        </group>
      ))}

      {/* Foul poles rise at the two ends of the curved outfield fence */}
      {[-1, 1].map((side) => (
        <group key={`foul-pole-${side}`} position={[side * 3.12, 0.18, -0.76]}>
          <mesh position={[0, 0.7, 0]}>
            <cylinderGeometry args={[0.025, 0.035, 1.4, 6]} />
            <meshStandardMaterial color="#f2e7c4" emissive={nightMode ? "#f6d98a" : "#000000"} emissiveIntensity={nightMode ? 0.7 : 0} />
          </mesh>
          {nightMode && <pointLight position={[0, 1.25, 0]} color="#fff0c7" intensity={0.3} distance={2.2} />}
        </group>
      ))}

      {/* Outfield distance plaques mounted to the curved fence */}
      {[
        { x: -2.45, z: -2.7, label: "310" },
        { x: 0, z: -4.12, label: "390" },
        { x: 2.45, z: -2.7, label: "335" },
      ].map((m, i) => (
        <group key={`distance-plaque-${i}`} position={[m.x, 0.56, m.z]}>
          <mesh>
            <boxGeometry args={[0.42, 0.2, 0.045]} />
            <meshStandardMaterial color="#f0e7cb" />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <boxGeometry args={[0.32, 0.12, 0.018]} />
            <meshStandardMaterial color="#31513d" emissive={nightMode ? "#4e8e5b" : "#000000"} emissiveIntensity={nightMode ? 0.7 : 0} />
          </mesh>
        </group>
      ))}

      {/* Infield dirt is a true rotated square, with the grass cutout inside it */}
      <mesh position={[0, 0.205, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <shapeGeometry args={[infieldDirt]} />
        <meshStandardMaterial color={dirt} roughness={1} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.222, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <shapeGeometry args={[infieldGrass]} />
        <meshStandardMaterial color={grassAlt} roughness={1} side={THREE.DoubleSide} />
      </mesh>

      {/* Pitcher's mound, rubber, bases, home plate, batter's boxes and coaches' boxes */}
      <mesh position={[0, 0.255, 1.36]}>
        <cylinderGeometry args={[0.23, 0.27, 0.09, 12]} />
        <meshStandardMaterial color={dirt} />
      </mesh>
      <mesh position={[0, 0.31, 1.36]}>
        <boxGeometry args={[0.18, 0.025, 0.07]} />
        <meshStandardMaterial color="#fffdf1" />
      </mesh>
      {[
        { x: 0, z: 2.38, name: "home" },
        { x: 1.02, z: 1.36, name: "first" },
        { x: 0, z: 0.34, name: "second" },
        { x: -1.02, z: 1.36, name: "third" },
      ].map((b) => (
        <mesh key={`base-${b.name}`} position={[b.x, 0.255, b.z]} rotation={[0, Math.PI / 4, 0]}>
          <boxGeometry args={[0.13, 0.035, 0.13]} />
          <meshStandardMaterial color="#fffdf1" />
        </mesh>
      ))}
      {/* Home plate as a small pentagon */}
      <mesh position={[0, 0.257, 2.39]} rotation={[-Math.PI / 2, 0, 0]}>
        <shapeGeometry args={[(() => {
          const plate = new THREE.Shape();
          plate.moveTo(-0.09, -0.04);
          plate.lineTo(0.09, -0.04);
          plate.lineTo(0.09, 0.07);
          plate.lineTo(0, 0.13);
          plate.lineTo(-0.09, 0.07);
          plate.closePath();
          return plate;
        })()]} />
        <meshStandardMaterial color="#ffffff" side={THREE.DoubleSide} />
      </mesh>
      {[-0.2, 0.2].map((x) => (
        <mesh key={`batter-box-${x}`} position={[x, 0.25, 2.38]}>
          <boxGeometry args={[0.15, 0.012, 0.32]} />
          <meshStandardMaterial color="#fff8df" />
        </mesh>
      ))}
      {[-1, 1].map((side) => {
        // Fair/foul boundary: each line begins at the outside edge of home plate
        // and passes through first/third base before reaching the matching foul pole.
        const home = { x: 0, z: 2.39 };
        const pole = { x: side * 3.12, z: -0.76 };
        const dx = pole.x - home.x;
        const dz = pole.z - home.z;
        const length = Math.sqrt(dx * dx + dz * dz);
        const centerX = (home.x + pole.x) / 2;
        const centerZ = (home.z + pole.z) / 2;
        const angle = Math.atan2(dx, dz);
        return (
          <mesh
            key={`foul-line-${side}`}
            position={[centerX, 0.265, centerZ]}
            rotation={[0, angle, 0]}
          >
            <boxGeometry args={[0.035, 0.012, length]} />
            <meshStandardMaterial color="#fff8df" emissive={nightMode ? "#d7d0b5" : "#000000"} emissiveIntensity={nightMode ? 0.18 : 0} />
          </mesh>
        );
      })}

      {/* Lower-deck seating follows the first- and third-base lines, angled toward home plate */}
      {[-1, 1].map((side) => (
        <group key={`baseline-stands-${side}`}>
          {sideSeatRows.map((row) => (
            <group key={`baseline-seat-row-${side}-${row}`}>
              {Array.from({ length: 10 }, (_, j) => j).map((j) => {
                const t = j / 9;
                const x = side * (3.05 - 0.78 * t) + side * row * 0.085;
                const z = -1.05 + t * 4.0 + row * 0.07;
                return (
                  <group key={`baseline-seat-${side}-${row}-${j}`} position={[x, 0.28 + row * 0.075, z]} rotation={[0, side * -0.18, 0]}>
                    <mesh>
                      <boxGeometry args={[0.28, 0.07, 0.19]} />
                      <meshStandardMaterial color={seatColors[(row + j) % seatColors.length]} roughness={0.75} />
                    </mesh>
                    {row % 2 === 0 && <mesh position={[0, 0.075, 0]}>
                      <sphereGeometry args={[0.027, 5, 4]} />
                      <meshStandardMaterial color={seatColors[(row + j + 2) % seatColors.length]} />
                    </mesh>}
                  </group>
                );
              })}
            </group>
          ))}
          {/* Upper deck is set back and elevated, following the same angled baseline */}
          {Array.from({ length: 6 }, (_, row) => row).map((row) => (
            <group key={`baseline-upper-${side}-${row}`}>
              {Array.from({ length: 9 }, (_, j) => j).map((j) => {
                const t = j / 8;
                const x = side * (3.75 - 0.72 * t);
                const z = -0.8 + t * 3.5 + row * 0.055;
                return (
                  <mesh key={`upper-seat-${side}-${row}-${j}`} position={[x, 1.12 + row * 0.075, z]} rotation={[0, side * -0.18, 0]}>
                    <boxGeometry args={[0.29, 0.065, 0.18]} />
                    <meshStandardMaterial color={seatColors[(row + j + 1) % seatColors.length]} roughness={0.75} />
                  </mesh>
                );
              })}
            </group>
          ))}
          {/* New uppermost third deck: a compact, elevated tier set farther back from the second deck */}
          {Array.from({ length: 4 }, (_, row) => row).map((row) => (
            <group key={`baseline-third-deck-${side}-${row}`}>
              {Array.from({ length: 8 }, (_, j) => j).map((j) => {
                const t = j / 7;
                const x = side * (4.42 - 0.62 * t);
                const z = -0.62 + t * 3.0 + row * 0.045;
                return (
                  <mesh key={`third-deck-seat-${side}-${row}-${j}`} position={[x, 1.76 + row * 0.075, z]} rotation={[0, side * -0.18, 0]}>
                    <boxGeometry args={[0.3, 0.065, 0.18]} />
                    <meshStandardMaterial color={seatColors[(row + j + 3) % seatColors.length]} roughness={0.75} />
                  </mesh>
                );
              })}
            </group>
          ))}
          <mesh position={[side * 4.08, 1.64, 0.9]} rotation={[0, side * -0.18, 0]} castShadow>
            <boxGeometry args={[0.72, 0.16, 4.0]} />
            <meshStandardMaterial color={brick} roughness={0.88} />
          </mesh>
          <mesh position={[side * 3.45, 0.7, 0.95]} rotation={[0, side * -0.18, 0]} castShadow>
            <boxGeometry args={[0.62, 0.7, 4.35]} />
            <meshStandardMaterial color={brick} roughness={0.88} />
          </mesh>
          <mesh position={[side * 3.45, 1.08, 0.95]} rotation={[0, side * -0.18, 0]}>
            <boxGeometry args={[0.67, 0.07, 4.4]} />
            <meshStandardMaterial color={nightMode ? "#26322b" : "#354238"} />
          </mesh>
        </group>
      ))}

      {/* Curved outfield seating is segmented along the arc, not boxed in like a soccer pitch */}
      {outfieldSeatRows.map((row) => (
        <group key={`outfield-stand-row-${row}`}>
          {outfieldSeats.map((i) => {
            const x = -2.75 + i * (5.5 / 14);
            const z = -3.05 - 0.72 * (1 - Math.abs(x) / 2.75) + row * 0.09;
            return (
              <mesh key={`outfield-seat-${row}-${i}`} position={[x, 0.32 + row * 0.085, z]} rotation={[0, x * 0.12, 0]}>
                <boxGeometry args={[0.31, 0.07, 0.2]} />
                <meshStandardMaterial color={seatColors[(row + i) % seatColors.length]} roughness={0.75} />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* Third deck continues across the home-plate grandstand, above the existing lower and upper tiers */}
      <group position={[0, 0, 3.12]}>
        <mesh position={[0, 1.73, 0.16]} castShadow>
          <boxGeometry args={[4.55, 0.16, 1.05]} />
          <meshStandardMaterial color={brick} roughness={0.88} />
        </mesh>
        {Array.from({ length: 4 }, (_, row) => row).map((row) => (
          <group key={`home-third-deck-row-${row}`} position={[0, 1.82 + row * 0.075, -0.03 + row * 0.075]}>
            {Array.from({ length: 15 }, (_, j) => j).map((j) => (
              <mesh key={`home-third-seat-${row}-${j}`} position={[-1.95 + j * 0.278, 0, 0]}>
                <boxGeometry args={[0.22, 0.06, 0.14]} />
                <meshStandardMaterial color={seatColors[(row + j + 2) % seatColors.length]} roughness={0.75} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      {/* Home-plate grandstand and press box behind the backstop */}
      <group position={[0, 0, 3.12]}>
        <mesh position={[0, 0.38, 0.35]} castShadow>
          <boxGeometry args={[4.9, 0.58, 1.2]} />
          <meshStandardMaterial color={concrete} />
        </mesh>
        {Array.from({ length: 7 }, (_, row) => row).map((row) => (
          <group key={`home-plate-row-${row}`} position={[0, 0.68 + row * 0.09, 0.0 + row * 0.12]}>
            {Array.from({ length: 17 }, (_, j) => j).map((j) => (
              <mesh key={`home-plate-seat-${row}-${j}`} position={[-2.05 + j * 0.256, 0, 0]}>
                <boxGeometry args={[0.21, 0.065, 0.14]} />
                <meshStandardMaterial color={seatColors[(row + j) % seatColors.length]} />
              </mesh>
            ))}
          </group>
        ))}
        <mesh position={[0, 1.55, 0.5]} castShadow>
          <boxGeometry args={[3.2, 0.45, 0.38]} />
          <meshStandardMaterial color={brick} />
        </mesh>
        <mesh position={[0, 1.56, 0.70]}>
          <boxGeometry args={[2.85, 0.28, 0.035]} />
          <meshStandardMaterial color={nightMode ? "#a9c9c6" : "#688c91"} emissive={nightMode ? "#8cc9d0" : "#000000"} emissiveIntensity={nightMode ? 0.8 : 0} />
        </mesh>
        <mesh position={[0, 1.88, 0.48]} castShadow>
          <boxGeometry args={[5.15, 0.13, 1.45]} />
          <meshStandardMaterial color={nightMode ? "#1d2923" : "#344238"} />
        </mesh>
      </group>

      {/* Dugouts sit outside the foul lines along the first- and third-base sides */}
      {[-1, 1].map((side, i) => (
        <group key={`dugout-${i}`} position={[side * 1.85, 0.18, 2.1]}>
          <mesh position={[0, 0.18, 0]} castShadow>
            <boxGeometry args={[0.72, 0.32, 0.46]} />
            <meshStandardMaterial color="#d8d8c7" />
          </mesh>
          <mesh position={[0, 0.37, 0]}>
            <boxGeometry args={[0.8, 0.07, 0.52]} />
            <meshStandardMaterial color="#263d31" />
          </mesh>
          <mesh position={[0, 0.19, 0.235]}>
            <boxGeometry args={[0.48, 0.035, 0.025]} />
            <meshStandardMaterial color="#795a3e" />
          </mesh>
          {nightMode && <pointLight position={[0, 0.42, 0]} color="#ffe5b0" intensity={0.25} distance={1.5} />}
        </group>
      ))}

      {/* Bullpens removed as requested; seating bowl remains open along both foul-line sides. */}

      {/* Fenway-style manual scoreboard in left field and a compact center-field video board */}
      <group position={[-2.92, 0.75, -2.45]} rotation={[0, -0.12, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.12, 0.72, 1.25]} />
          <meshStandardMaterial color={nightMode ? "#14251d" : "#1f3528"} />
        </mesh>
        {Array.from({ length: 6 }, (_, i) => i).map((i) => (
          <mesh key={`manual-score-${i}`} position={[0.07, 0.25 - i * 0.09, -0.42 + (i % 3) * 0.4]}>
            <boxGeometry args={[0.018, 0.035, 0.16]} />
            <meshStandardMaterial color={nightMode ? "#f7d879" : "#e9dcae"} emissive={nightMode ? "#d99b38" : "#000000"} emissiveIntensity={nightMode ? 0.8 : 0} />
          </mesh>
        ))}
      </group>
      <group position={[0, 1.22, -3.58]}>
        <mesh castShadow>
          <boxGeometry args={[1.7, 0.82, 0.18]} />
          <meshStandardMaterial color="#1d2925" metalness={0.3} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.02, 0.105]}>
          <boxGeometry args={[1.48, 0.58, 0.025]} />
          <meshStandardMaterial color={nightMode ? "#173b2b" : "#254c37"} emissive={nightMode ? "#27d96c" : "#000000"} emissiveIntensity={nightMode ? 2 : 0.08} />
        </mesh>
        {[-0.5, -0.25, 0, 0.25, 0.5].map((x, i) => (
          <mesh key={`score-digit-${i}`} position={[x, -0.15, 0.13]}>
            <boxGeometry args={[0.08, 0.15, 0.025]} />
            <meshStandardMaterial color="#ffdf8d" emissive={nightMode ? "#ffc65e" : "#000000"} emissiveIntensity={nightMode ? 2 : 0} />
          </mesh>
        ))}
        {nightMode && <pointLight position={[0, 0, 0.55]} color="#6affad" intensity={0.8} distance={4} />}
      </group>

      {/* Ticket gates and concessions face the city street, outside the playing field */}
      <mesh position={[0, 0.16, 4.62]}>
        <boxGeometry args={[4.2, 0.05, 0.32]} />
        <meshStandardMaterial color={nightMode ? "#6a756b" : "#d8d5c5"} />
      </mesh>
      {[-1.5, -0.5, 0.5, 1.5].map((x) => (
        <group key={`entry-gate-${x}`} position={[x, 0.2, 4.58]}>
          <mesh position={[0, 0.18, 0]}>
            <boxGeometry args={[0.12, 0.36, 0.12]} />
            <meshStandardMaterial color="#47584d" metalness={0.3} />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[0.2, 0.06, 0.18]} />
            <meshStandardMaterial color="#d8c58b" emissive={nightMode ? "#ffca63" : "#000000"} emissiveIntensity={nightMode ? 1 : 0} />
          </mesh>
        </group>
      ))}
      {[-2.35, 2.35].map((x, i) => (
        <group key={`concession-${i}`} position={[x, 0.2, 3.82]}>
          <mesh position={[0, 0.3, 0]} castShadow>
            <boxGeometry args={[0.78, 0.6, 0.52]} />
            <meshStandardMaterial color={i === 0 ? "#a84438" : "#c4a64c"} />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <boxGeometry args={[0.84, 0.08, 0.6]} />
            <meshStandardMaterial color="#eee4cf" />
          </mesh>
          <mesh position={[0, 0.32, 0.27]}>
            <boxGeometry args={[0.42, 0.2, 0.025]} />
            <meshStandardMaterial color="#273b30" emissive={nightMode ? "#ffc85d" : "#000000"} emissiveIntensity={nightMode ? 1.4 : 0} />
          </mesh>
          {nightMode && <pointLight position={[0, 0.65, 0.35]} color="#ffdb91" intensity={0.35} distance={2} />}
        </group>
      ))}

      {/* Floodlights around the irregular bowl, bright in night mode */}
      {[
        [-3.35, -2.8], [3.35, -2.8], [-3.55, 1.85], [3.55, 1.85],
      ].map(([x, z], i) => (
        <group key={`stadium-floodlight-${i}`} position={[x, 0, z]}>
          <mesh position={[0, 1.45, 0]} castShadow>
            <cylinderGeometry args={[0.025, 0.045, 2.9, 6]} />
            <meshStandardMaterial color="#aab4aa" metalness={0.35} />
          </mesh>
          <mesh position={[0, 2.93, 0]}>
            <boxGeometry args={[0.42, 0.15, 0.18]} />
            <meshStandardMaterial color={nightMode ? "#fff1cb" : "#dfe5d7"} emissive={nightMode ? "#ffe3a0" : "#000000"} emissiveIntensity={nightMode ? 3 : 0} />
          </mesh>
          {nightMode && <pointLight position={[0, 2.9, 0]} color="#ffe8b4" intensity={2.2} distance={8} decay={2} />}
        </group>
      ))}
    </group>
  );
}

function BusStop() {
  const nightMode = useContext(NightModeContext);
  return (
    <group position={[13.55, 0.07, -10.2]}>
      {/* Paved waiting pad beside the straight east connector road */}
      <mesh position={[0.15, 0.035, 0]}>
        <boxGeometry args={[2.35, 0.07, 2.8]} />
        <meshStandardMaterial color={nightMode ? "#58645f" : "#c4c8b9"} roughness={1} />
      </mesh>
      {/* Shelter frame and transparent-looking side panels */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <boxGeometry args={[1.65, 0.08, 2.05]} />
        <meshStandardMaterial color="#435b4e" />
      </mesh>
      {[-0.78, 0.78].map((x) => [-0.92, 0.92].map((z) => (
        <mesh key={`${x}-${z}`} position={[x, 0.63, z]}>
          <boxGeometry args={[0.06, 1.12, 0.06]} />
          <meshStandardMaterial color="#596e63" metalness={0.25} />
        </mesh>
      )))}
      <mesh position={[0, 0.65, -0.9]}>
        <boxGeometry args={[1.48, 0.9, 0.035]} />
        <meshStandardMaterial color={nightMode ? "#6f9297" : "#9bbdc0"} transparent opacity={0.58} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.35, 0.25]} castShadow>
        <boxGeometry args={[1.1, 0.1, 0.34]} />
        <meshStandardMaterial color="#785a3e" />
      </mesh>
      {/* Route sign facing the road */}
      <mesh position={[-1.03, 1.1, 0.72]}>
        <boxGeometry args={[0.07, 1.9, 0.07]} />
        <meshStandardMaterial color="#68776c" />
      </mesh>
      <mesh position={[-1.03, 1.82, 0.72]}>
        <boxGeometry args={[0.48, 0.58, 0.08]} />
        <meshStandardMaterial color="#e2d9a5" emissive={nightMode ? "#d7b75c" : "#000000"} emissiveIntensity={nightMode ? 0.7 : 0} />
      </mesh>
      {nightMode && (
        <>
          <mesh position={[0, 1.1, 0]}>
            <boxGeometry args={[1.1, 0.025, 0.025]} />
            <meshStandardMaterial color="#fff0bd" emissive="#ffd98a" emissiveIntensity={3} />
          </mesh>
          <pointLight position={[0, 1.0, 0]} color="#ffe7af" intensity={1.0} distance={5} decay={2} />
        </>
      )}
    </group>
  );
}

function City() {
  // Buildings stay outside the airport's central runway corridor.
  const buildings = [
    [-18, -16, 3.2, 3, 4.2],
    [-17, -12, 2.6, 3.1, 6.2],
    [-17, -1, 3.2, 3, 3.4],
    [17, -16, 3.5, 3, 4.5],
    [20, -12, 3, 3.3, 5.8],
    [-18, -5, 3, 3.3, 5.5],
    [-17, 3, 3.5, 3.5, 3.8],
    [-12, 10, 3.1, 3, 6.5],
    [17, -4, 3.3, 3, 4.2],
    [20, 3, 3.1, 3.3, 7.2],
    [20, 16, 3.1, 3.1, 4.3],
    [-7, 17, 3.2, 3.3, 3.7],
    [-12, -10, 3.1, 3.2, 4.4],
  ];

  const colors = ["#8c9f91", "#a2afa0", "#718a7c", "#899b90", "#9aa99b"];

  return (
    <group>
      {buildings.map(([x, z, w, d, h], i) => (
        <group key={i} position={[x, 0.04, z]}>
          <Building
            width={w}
            depth={d}
            height={h}
            color={colors[i % colors.length]}
            seed={i}
          />
        </group>
      ))}

      {/* Continuous perimeter road loop: no streets cut through the airport. */}
      <mesh position={[0, 0.05, -20]}>
        <boxGeometry args={[46, 0.06, 1.2]} />
        <meshStandardMaterial color="#56635b" />
      </mesh>
      <mesh position={[0, 0.05, 20]}>
        <boxGeometry args={[46, 0.06, 1.2]} />
        <meshStandardMaterial color="#56635b" />
      </mesh>
      <mesh position={[-23, 0.05, 0]}>
        <boxGeometry args={[1.2, 0.06, 40]} />
        <meshStandardMaterial color="#56635b" />
      </mesh>
      <mesh position={[23, 0.05, 0]}>
        <boxGeometry args={[1.2, 0.06, 40]} />
        <meshStandardMaterial color="#56635b" />
      </mesh>

      {/* Two interior connector roads follow the blue-marked routes. */}
      {[leftConnector, rightConnector].map((path, pathIndex) =>
        path.slice(0, -1).map((point, i) => {
          const next = path[i + 1];
          const dx = next[0] - point[0];
          const dz = next[2] - point[2];
          const length = Math.sqrt(dx * dx + dz * dz);
          const angle = -Math.atan2(dz, dx);
          return (
            <mesh
              key={`connector-${pathIndex}-${i}`}
              position={[(point[0] + next[0]) / 2, 0.05, (point[2] + next[2]) / 2]}
              rotation={[0, angle, 0]}
            >
              <boxGeometry args={[length + 0.12, 0.06, 1.2]} />
              <meshStandardMaterial color="#56635b" />
            </mesh>
          );
        }),
      )}

      {[
        [-20, 0, -15],
        [-20, 0, 4],
        [-8, 0, -21],
        [4, 0, -21],
        [18, 0, -21],
        [21, 0, -7],
        [21, 0, 7],
        [12, 0, 21],
        [-3, 0, 21],
        [-21, 0, -9],
        [-21, 0, 7],
        [-21, 0, 18],
        [20.5, 0, -8],
        [20.5, 0, 9],
        [6, 0, 18],
      ].map((p, i) => (
        <Tree
          key={i}
          position={p as [number, number, number]}
          scale={0.8 + (i % 3) * 0.12}
        />
      ))}
    </group>
  );
}

function Hangar() {
  return (
    <group>
      <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.1, 1.6, 2.4]} />
        <meshStandardMaterial color="#c3c8bd" />
      </mesh>
      <mesh position={[0, 1.75, 0]} castShadow>
        <boxGeometry args={[3.25, 0.22, 2.55]} />
        <meshStandardMaterial color="#40594b" />
      </mesh>
      <mesh position={[0, 0.68, 1.215]}>
        <boxGeometry args={[1.85, 1.15, 0.05]} />
        <meshStandardMaterial color="#26332e" />
      </mesh>
      <mesh position={[0, 0.68, 1.25]}>
        <boxGeometry args={[0.07, 1.15, 0.035]} />
        <meshStandardMaterial color="#89988a" />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[3.6, 0.2, 2.9]} />
        <meshStandardMaterial color="#a5ada3" />
      </mesh>
    </group>
  );
}

function Propeller() {
  const ref = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.x += delta * 35;
  });

  return (
    <group ref={ref} position={[1.62, 0, 0]}>
      <mesh>
        <boxGeometry args={[0.05, 0.75, 0.06]} />
        <meshStandardMaterial color="#303b34" />
      </mesh>
    </group>
  );
}

function Airplane() {
  return (
    <group scale={0.82}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.19, 0.24, 2.5, 12]} />
        <meshStandardMaterial color="#e7e6d9" roughness={0.4} />
      </mesh>
      <mesh
        position={[1.3, 0, 0]}
        rotation={[0, 0, -Math.PI / 2]}
        castShadow
      >
        <coneGeometry args={[0.2, 0.55, 12]} />
        <meshStandardMaterial color="#d2d8ce" />
      </mesh>
      <mesh position={[0, 0.04, 0]} castShadow>
        <boxGeometry args={[0.5, 0.08, 3.4]} />
        <meshStandardMaterial color="#526d5a" />
      </mesh>
      <mesh position={[-1, 0.1, 0]} castShadow>
        <boxGeometry args={[0.35, 0.06, 1.15]} />
        <meshStandardMaterial color="#526d5a" />
      </mesh>
      <mesh position={[-1, 0.28, 0]} castShadow>
        <boxGeometry args={[0.4, 0.55, 0.08]} />
        <meshStandardMaterial color="#526d5a" />
      </mesh>
      <mesh position={[0.35, 0.19, 0]} castShadow>
        <boxGeometry args={[0.58, 0.3, 0.34]} />
        <meshStandardMaterial color="#6f9eaa" metalness={0.3} roughness={0.2} />
      </mesh>
      {[
        [-0.3, -0.23, -0.35],
        [-0.3, -0.23, 0.35],
        [0.9, -0.23, 0],
      ].map((p, i) => (
        <mesh
          key={i}
          position={p as [number, number, number]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.09, 0.09, 0.07, 12]} />
          <meshStandardMaterial color="#202522" />
        </mesh>
      ))}
      {/* Aircraft navigation and beacon lights */}
      <mesh position={[0.05, 0.05, -1.62]}>
        <sphereGeometry args={[0.075, 10, 10]} />
        <meshStandardMaterial color="#ff3939" emissive="#ff1010" emissiveIntensity={3} />
      </mesh>
      <mesh position={[0.05, 0.05, 1.62]}>
        <sphereGeometry args={[0.075, 10, 10]} />
        <meshStandardMaterial color="#39ff9a" emissive="#10ff80" emissiveIntensity={3} />
      </mesh>
      <mesh position={[1.58, 0.02, 0]}>
        <sphereGeometry args={[0.07, 10, 10]} />
        <meshStandardMaterial color="#fff1b0" emissive="#ffd45c" emissiveIntensity={4} />
      </mesh>
      <pointLight position={[1.65, 0.02, 0]} color="#ffe2a0" intensity={3.5} distance={9} decay={2} />
      <pointLight position={[0.05, 0.05, -1.62]} color="#ff3030" intensity={1.2} distance={3} />
      <pointLight position={[0.05, 0.05, 1.62]} color="#30ff9a" intensity={1.2} distance={3} />
      <Propeller />
    </group>
  );
}

/*
 * Staggered flight circuits use separate parallel runways. The circuit climbs
 * above and stays outside the city footprint before making a high final approach.
 */
function AnimatedAirplane({
  onSelect,
  startOffset = 0,
  runwayIndex = 0,
}: {
  onSelect: (id: string) => void;
  startOffset?: number;
  runwayIndex?: 0 | 1;
}) {
  const planeRef = useRef<THREE.Group>(null);
  const elapsed = useRef(0);

  const runwayX = runwayIndex === 0 ? -3.4 : 3.4;
  const apronX = runwayIndex === 0 ? -1.5 : 1.5;
  const taxiX = runwayIndex === 0 ? -2.5 : 2.5;

  // Each aircraft uses its own runway and a smooth, mirrored circuit.
  // The circuit stays outside the building footprint and avoids abrupt S-turns.
  // Both climb straight out from their assigned runway, make one broad turn,
  // fly a stable downwind/base leg, then align early with final approach.
  const side = runwayIndex === 0 ? -1 : 1;
  const points: [number, number, number][] = [
    [apronX, 0.48, 4.8],
    [apronX, 0.48, 4.8],
    [taxiX, 0.48, 4.0],
    [runwayX, 0.48, 2.0],
    [runwayX, 0.48, -3.0],
    [runwayX, 0.48, -8.0],
    [runwayX, 0.48, -12.0],
    [runwayX, 0.7, -16.0],
    [runwayX, 1.8, -20.0],
    [runwayX, 4.2, -24.0],
    [runwayX + side * 2.0, 7.2, -27.0],
    [runwayX + side * 6.0, 9.6, -29.0],
    [side * 13.0, 10.8, -29.0],
    [side * 19.0, 11.0, -26.0],
    [side * 22.0, 11.0, -20.0],
    [side * 23.0, 11.0, -11.0],
    [side * 23.0, 11.0, 1.0],
    [side * 22.0, 11.0, 12.0],
    [side * 18.0, 11.0, 21.0],
    [side * 12.0, 11.0, 27.0],
    [side * 6.0, 10.8, 29.0],
    [runwayX, 10.0, 29.0],
    [runwayX, 9.0, 24.0],
    [runwayX, 7.0, 19.0],
    [runwayX, 4.0, 13.0],
    [runwayX, 1.2, 8.0],
    // Roll out on the runway, then make one smooth taxi turn to the apron.
    [runwayX, 0.48, 4.0],
    [runwayX, 0.48, 2.5],
    [taxiX, 0.48, 3.5],
    [apronX, 0.48, 4.8],
  ];

  const route = useRef(
    new THREE.CatmullRomCurve3(
      points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      false,
      "centripetal",
    ),
  );

  useFrame((_, delta) => {
    if (!planeRef.current) return;

    elapsed.current += Math.min(delta, 0.05);

    const cycleDuration = 46;
    const pauseDuration = 4;
    const cycleTime = (elapsed.current + startOffset) % cycleDuration;

    // Hold position at the parking stand at the beginning of each cycle.
    if (cycleTime < pauseDuration) {
      planeRef.current.position.set(apronX, 0.48, 4.8);
      return;
    }

    const flightTime = cycleTime - pauseDuration;
    const flightDuration = cycleDuration - pauseDuration;
    const progress = THREE.MathUtils.clamp(flightTime / flightDuration, 0, 1);

    const point = route.current.getPointAt(progress);
    const tangent = route.current.getTangentAt(progress).normalize();

    planeRef.current.position.copy(point);

    // The model's nose points along local +X. Use stable heading and pitch,
    // with roll locked to zero so the aircraft cannot barrel-roll or backflip.
    const horizontalSpeed = Math.max(0.0001, Math.hypot(tangent.x, tangent.z));
    planeRef.current.rotation.order = "YXZ";
    planeRef.current.rotation.y = Math.atan2(-tangent.z, tangent.x);
    planeRef.current.rotation.x = 0;
    planeRef.current.rotation.z = THREE.MathUtils.clamp(
      Math.atan2(tangent.y, horizontalSpeed),
      -0.22,
      0.22,
    );
  });

  return (
    <group
      ref={planeRef}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onSelect("aviation");
      }}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      <Airplane />
    </group>
  );
}


function Windsock({ position }: { position: [number, number, number] }) {
  const sock = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!sock.current) return;
    sock.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.35) * 0.35;
    sock.current.rotation.z = -0.12 + Math.sin(state.clock.elapsedTime * 0.8) * 0.06;
  });
  const nightMode = useContext(NightModeContext);
  return (
    <group position={position}>
      <mesh position={[0, 0.65, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.05, 1.3, 8]} />
        <meshStandardMaterial color="#aeb8b0" metalness={0.45} />
      </mesh>
      <group ref={sock} position={[0, 1.23, 0]}>
        <mesh rotation={[0, 0, -Math.PI / 2]} position={[0.32, 0, 0]}>
          <cylinderGeometry args={[0.12, 0.045, 0.72, 8, 1, true]} />
          <meshStandardMaterial color="#f6f0d5" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0.32, 0.065, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <cylinderGeometry args={[0.123, 0.11, 0.19, 8, 1, true]} />
          <meshStandardMaterial color="#e65d4f" side={THREE.DoubleSide} />
        </mesh>
      </group>
      {nightMode && <pointLight position={[0, 1.2, 0]} color="#ffdca0" intensity={0.5} distance={3} />}
    </group>
  );
}

function AirportBeacon({ position }: { position: [number, number, number] }) {
  const beacon = useRef<THREE.Group>(null);
  const nightMode = useContext(NightModeContext);
  useFrame((_, delta) => {
    if (beacon.current) beacon.current.rotation.y += delta * 1.8;
  });
  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.14, 0.16, 0.16, 10]} />
        <meshStandardMaterial color="#53655a" />
      </mesh>
      <group ref={beacon} position={[0, 0.2, 0]}>
        <mesh>
          <sphereGeometry args={[0.13, 10, 10]} />
          <meshStandardMaterial color={nightMode ? "#d7f3ff" : "#9ab8a4"} emissive={nightMode ? "#7fc8ff" : "#000000"} emissiveIntensity={nightMode ? 3 : 0} />
        </mesh>
        {nightMode && <pointLight color="#a9d8ff" intensity={2.2} distance={10} />}
      </group>
    </group>
  );
}

function AirportGroundEquipment() {
  const nightMode = useContext(NightModeContext);
  return (
    <group>
      {/* Fuel truck parked beside the hangar */}
      <group position={[-9.25, 0.23, 3.5]}>
        <mesh castShadow><boxGeometry args={[0.72, 0.42, 1.25]} /><meshStandardMaterial color="#d9e0d7" /></mesh>
        <mesh position={[0, 0.25, -0.12]}><boxGeometry args={[0.62, 0.24, 0.5]} /><meshStandardMaterial color="#91b5bd" /></mesh>
        <mesh position={[0, 0.12, 0.35]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.2, 0.2, 0.46, 12]} /><meshStandardMaterial color="#d5d7cd" /></mesh>
        {[-0.35, 0.35].map((x) => [-0.38, 0.38].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, -0.13, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.08, 10]} /><meshStandardMaterial color="#202522" />
          </mesh>
        )))}
        {nightMode && <pointLight position={[0, 0.35, -0.62]} color="#ffe6a1" intensity={0.8} distance={4} />}
      </group>
      {/* Baggage tug and two carts */}
      <group position={[-9.0, 0.16, 6.0]}>
        <mesh castShadow><boxGeometry args={[0.42, 0.28, 0.62]} /><meshStandardMaterial color="#d3b85f" /></mesh>
        <mesh position={[0, 0.17, -0.12]}><boxGeometry args={[0.3, 0.12, 0.28]} /><meshStandardMaterial color="#a9c6c4" /></mesh>
        {[0.6, 1.15].map((z) => (
          <group key={z} position={[0, 0, z]}>
            <mesh position={[0, 0.12, 0]} castShadow><boxGeometry args={[0.62, 0.24, 0.42]} /><meshStandardMaterial color="#b8c0b6" /></mesh>
            {[-0.24, 0.24].map((x) => <mesh key={x} position={[x, -0.06, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, 0.06, 8]} /><meshStandardMaterial color="#252b28" /></mesh>)}
          </group>
        ))}
      </group>
    </group>
  );
}

function PapiLights({ position }: { position: [number, number, number] }) {
  const nightMode = useContext(NightModeContext);
  return (
    <group position={position}>
      {[0, 1, 2, 3].map((i) => (
        <group key={i} position={[i * 0.22, 0, 0]}>
          <mesh position={[0, 0.1, 0]}>
            <boxGeometry args={[0.13, 0.12, 0.16]} />
            <meshStandardMaterial color={i < 2 ? "#f4f1e5" : "#e75d55"} emissive={nightMode ? (i < 2 ? "#fff0d0" : "#ff3028") : "#000000"} emissiveIntensity={nightMode ? 2.5 : 0} />
          </mesh>
          {nightMode && <pointLight position={[0, 0.18, 0]} color={i < 2 ? "#fff0d0" : "#ff3028"} intensity={0.22} distance={1.8} />}
        </group>
      ))}
    </group>
  );
}

function Airport() {
  const nightMode = useContext(NightModeContext);
  return (
    <group>
      {/* Extended runway */}
      <mesh position={[-3.4, 0.055, 0]} receiveShadow>
        <boxGeometry args={[3.8, 0.07, 38]} />
        <meshStandardMaterial color="#48534d" roughness={1} />
      </mesh>
      {/* Parallel runway two */}
      <mesh position={[3.4, 0.055, 0]} receiveShadow>
        <boxGeometry args={[3.8, 0.07, 38]} />
        <meshStandardMaterial color="#48534d" roughness={1} />
      </mesh>
      {/* Taxiway/apron connecting both runways, matching the marked expansion area */}
      <mesh position={[0, 0.062, -0.5]} receiveShadow>
        <boxGeometry args={[3.2, 0.065, 13.5]} />
        <meshStandardMaterial color="#69736d" roughness={1} />
      </mesh>
      <mesh position={[0, 0.07, 4.8]} receiveShadow>
        <boxGeometry args={[7.8, 0.08, 4.2]} />
        <meshStandardMaterial color="#89968c" />
      </mesh>
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={`apron-mark-${i}`} position={[-2.7 + i * 1.08, 0.12, 4.8]}>
          <boxGeometry args={[0.045, 0.012, 2.0]} />
          <meshStandardMaterial color="#e3e2ca" />
        </mesh>
      ))}
      {Array.from({ length: 38 }).map((_, i) =>
        [-3.4, 3.4].flatMap((centerX) => [centerX - 2.05, centerX + 2.05].map((x) => (
          <mesh key={`edge-light-${i}-${x}`} position={[x, 0.14, -18.5 + i * 1.0]}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial color="#fff0b5" emissive="#ffc76a" emissiveIntensity={nightMode ? 4.5 : 1.1} />
          </mesh>
        )))
      )}
      {Array.from({ length: 29 }).map((_, i) => (
        <mesh key={`runway2-center-${i}`} position={[3.4, 0.1, -18.2 + i * 1.3]}>
          <boxGeometry args={[0.12, 0.015, 0.65]} />
          <meshStandardMaterial color="#f0ead2" />
        </mesh>
      ))}

      {/* Centerline */}
      {Array.from({ length: 29 }).map((_, i) => (
        <mesh key={i} position={[-3.4, 0.1, -18.2 + i * 1.3]}>
          <boxGeometry args={[0.12, 0.015, 0.65]} />
          <meshStandardMaterial color="#f0ead2" />
        </mesh>
      ))}

      {/* Matching threshold bars at both ends of both runways. */}
      {[-3.4, 3.4].flatMap((centerX) => [-17.8, 17.8].flatMap((z) =>
        Array.from({ length: 5 }).map((_, i) => (
          <mesh key={`threshold-${centerX}-${z}-${i}`} position={[centerX - 1.3 + i * 0.65, 0.1, z]}>
            <boxGeometry args={[0.34, 0.018, 0.8]} />
            <meshStandardMaterial color="#f0ead2" />
          </mesh>
        )),
      ))}

      {/* Identical edge-light spacing on both runways. */}
      {Array.from({ length: 38 }).map((_, i) =>
        [-3.4, 3.4].flatMap((centerX) => [centerX - 2.05, centerX + 2.05].map((x) => (
          <mesh key={`runway-edge-${i}-${x}`} position={[x, 0.14, -18.5 + i * 1.0]}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial color="#f5dfa2" emissive="#ffc76a" emissiveIntensity={nightMode ? 4.5 : 1.1} />
          </mesh>
        )))
      )}

      {/* Taxiway and apron */}
      <mesh position={[-1.9, 0.065, 3.4]} receiveShadow>
        <boxGeometry args={[2.0, 0.07, 3.3]} />
        <meshStandardMaterial color="#69736d" />
      </mesh>
      <mesh position={[0, 0.07, 4.8]} receiveShadow>
        <boxGeometry args={[5.6, 0.08, 3.6]} />
        <meshStandardMaterial color="#89968c" />
      </mesh>

      {[-1.5, 0, 1.5].map((x) => (
        <mesh key={x} position={[x, 0.12, 4.7]}>
          <boxGeometry args={[0.055, 0.012, 1.7]} />
          <meshStandardMaterial color="#e3e2ca" />
        </mesh>
      ))}

      {/* Yellow taxiway centerlines linking each runway to the apron */}
      {[-3.4, 3.4].map((x) => (
        <mesh key={`taxi-center-${x}`} position={[x, 0.115, 3.1]}>
          <boxGeometry args={[0.07, 0.012, 7.2]} />
          <meshStandardMaterial color="#f1c84f" emissive={nightMode ? "#8a6a1e" : "#000000"} emissiveIntensity={nightMode ? 0.5 : 0} />
        </mesh>
      ))}
      {/* Hold-short double lines at each runway entry */}
      {[-3.4, 3.4].map((x) => [-1.1, -0.82].map((z) => (
        <mesh key={`hold-${x}-${z}`} position={[x, 0.12, z]}>
          <boxGeometry args={[3.1, 0.014, 0.07]} />
          <meshStandardMaterial color="#f0ead2" />
        </mesh>
      )))}
      {/* Apron tie-down points */}
      {[-2.6, -1.4, -0.2, 1.0, 2.2].map((x) => [-0.1, 0.8].map((z) => (
        <mesh key={`tie-${x}-${z}`} position={[x, 0.125, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.045, 0.065, 8]} />
          <meshBasicMaterial color="#d8d8c5" side={THREE.DoubleSide} />
        </mesh>
      )))}
      {/* Threshold identifiers and runway aiming-point blocks */}
      {[-3.4, 3.4].map((x) => (
        <group key={`aim-${x}`}>
          {[-10, 10].map((z) => [-0.65, 0.65].map((dx) => (
            <mesh key={`${z}-${dx}`} position={[x + dx, 0.105, z]}>
              <boxGeometry args={[0.24, 0.014, 2.2]} />
              <meshStandardMaterial color="#f0ead2" />
            </mesh>
          )))}
        </group>
      ))}
      <Windsock position={[5.9, 0.08, 5.5]} />
      <AirportBeacon position={[-7.0, 2.0, -5.0]} />
      {/* Paved parking apron in the marked area; keep the existing two vehicles in place. */}
      <group position={[-9.0, 0.08, 4.8]}>
        <mesh position={[0, 0.015, 0]} receiveShadow>
          <boxGeometry args={[4.8, 0.07, 4.8]} />
          <meshStandardMaterial color={nightMode ? "#414945" : "#737b73"} roughness={1} />
        </mesh>
        {[-1.7, -0.55, 0.6, 1.75].map((x) => (
          <mesh key={`airport-parking-line-${x}`} position={[x, 0.055, 0.65]}>
            <boxGeometry args={[0.025, 0.012, 2.25]} />
            <meshStandardMaterial color="#f3edcf" />
          </mesh>
        ))}
      </group>
      <AirportGroundEquipment />
      <PapiLights position={[-5.9, 0.08, 12.4]} />
      <PapiLights position={[0.9, 0.08, 12.4]} />

      {/* Green threshold lights and red runway-end lights */}
      {[-3.4, 3.4].map((x) => [-18.8, 18.8].map((z, endIndex) => (
        <group key={`end-light-${x}-${z}`}>
          {[-1.5, 1.5].map((dx) => (
            <mesh key={dx} position={[x + dx, 0.14, z]}>
              <sphereGeometry args={[0.065, 8, 8]} />
              <meshStandardMaterial
                color={endIndex === 0 ? "#43ff9b" : "#ff4b43"}
                emissive={endIndex === 0 ? "#19ff83" : "#ff2018"}
                emissiveIntensity={nightMode ? 4 : 0.7}
              />
            </mesh>
          ))}
        </group>
      )))}
      {/* Terminal and hangar sit west of the runway */}
      <group position={[-7.2, 0.1, 1.5]}>
        <Building width={3.2} depth={2.8} height={1.8} color="#aebbb0" seed={4} />
      </group>
      <group position={[-7.0, 0.12, -5.0]}>
        <Hangar />
      </group>

      {/* Control tower moved to the marked grass strip east of the runways */}
      <group position={[8.0, 0.08, 1.5]}>
        <mesh position={[0, 1.2, 0]} castShadow>
          <boxGeometry args={[0.9, 2.4, 0.9]} />
          <meshStandardMaterial color="#9aa99b" />
        </mesh>
        <mesh position={[0, 2.55, 0]} castShadow>
          <boxGeometry args={[1.35, 0.65, 1.35]} />
          <meshStandardMaterial color="#608c8a" roughness={0.3} />
        </mesh>
        <mesh position={[0, 2.92, 0]}>
          <boxGeometry args={[1.5, 0.12, 1.5]} />
          <meshStandardMaterial color="#445b4e" />
        </mesh>
      </group>
    </group>
  );
}

/*
 * Vehicles follow only the outer perimeter road loop; no road or vehicle
 * route enters the airport or crosses either runway.
 */
function Traffic() {
  const vehicles = useRef<(THREE.Group | null)[]>([]);
  const leaderProgress = useRef(0);
  const perimeter = useRef(
    new THREE.CatmullRomCurve3(
      [
        // North outer road between the two connector intersections.
        [-14.5, 0.2, -20], [-10, 0.2, -20], [-5, 0.2, -20],
        [0, 0.2, -20], [5, 0.2, -20], [11.5, 0.2, -20],
        // Right connector travels south.
        [11.5, 0.2, -16], [11.5, 0.2, -12], [11.5, 0.2, -8],
        [11.5, 0.2, -4], [11.5, 0.2, 0], [11.5, 0.2, 4],
        [11.5, 0.2, 8], [11.5, 0.2, 12], [11.5, 0.2, 16],
        [11.5, 0.2, 20],
        // South outer road travels west to the left connector.
        [5, 0.2, 20], [0, 0.2, 20], [-5, 0.2, 20], [-12.5, 0.2, 20],
        // Left connector is straight and aligned with the road geometry.
        [-14.5, 0.2, 16], [-14.5, 0.2, 12], [-14.5, 0.2, 8],
        [-14.5, 0.2, 4], [-14.5, 0.2, 0], [-14.5, 0.2, -4],
        [-14.5, 0.2, -8], [-14.5, 0.2, -12], [-14.5, 0.2, -16],
      ].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      true,
      "centripetal",
    ),
  );
  const vehicleCount = 8;
  const speed = 0.018;
  const colors = ["#c87555", "#d7d7c6", "#526b83", "#d3b86e", "#343d39", "#a7b8a2"];
  const nightMode = useContext(NightModeContext);

  useFrame((_, delta) => {
    leaderProgress.current = (leaderProgress.current + speed * Math.min(delta, 0.05)) % 1;
    vehicles.current.forEach((vehicle, i) => {
      if (!vehicle) return;
      const progress = (leaderProgress.current + i / vehicleCount) % 1;
      const point = perimeter.current.getPointAt(progress);
      const tangent = perimeter.current.getTangentAt(progress).normalize();
      vehicle.position.copy(point);
      vehicle.rotation.y = Math.atan2(-tangent.x, -tangent.z);
    });
  });

  return (
    <group>
      {Array.from({ length: vehicleCount }).map((_, i) => {
        const isBus = i === vehicleCount - 1;
        return (
          <group key={i} ref={(el) => { vehicles.current[i] = el; }}>
            {isBus ? (
              <>
                <mesh castShadow>
                  <boxGeometry args={[0.9, 0.42, 1.8]} />
                  <meshStandardMaterial color="#d8b84f" />
                </mesh>
                <mesh position={[0, 0.12, -0.02]}>
                  <boxGeometry args={[0.82, 0.16, 1.45]} />
                  <meshStandardMaterial color={nightMode ? "#ffe5a3" : "#a9c6c4"} emissive={nightMode ? "#ffd36a" : "#000000"} emissiveIntensity={nightMode ? 0.9 : 0} roughness={0.3} />
                </mesh>
              </>
            ) : (
              <>
                <mesh castShadow>
                  <boxGeometry args={[0.65, 0.28, 1.05]} />
                  <meshStandardMaterial color={colors[i % colors.length]} />
                </mesh>
                <mesh position={[0, 0.19, 0]}>
                  <boxGeometry args={[0.43, 0.18, 0.48]} />
                  <meshStandardMaterial color={nightMode ? "#ffe5a3" : "#a9c6c4"} emissive={nightMode ? "#ffd36a" : "#000000"} emissiveIntensity={nightMode ? 0.9 : 0} roughness={0.3} />
                </mesh>
              </>
            )}
            {[-0.2, 0.2].map((x) => (
              <mesh key={`front-${x}`} position={[x, -0.04, isBus ? -0.91 : -0.52]}>
                <boxGeometry args={[0.09, 0.07, 0.025]} />
                <meshStandardMaterial color="#fff0bc" emissive="#ffd98a" emissiveIntensity={nightMode ? 3 : 0.7} />
              </mesh>
            ))}
            {[-0.2, 0.2].map((x) => (
              <mesh key={`rear-${x}`} position={[x, -0.04, isBus ? 0.91 : 0.52]}>
                <boxGeometry args={[0.09, 0.07, 0.025]} />
                <meshStandardMaterial color="#d46c5b" emissive="#7e241c" emissiveIntensity={nightMode ? 2 : 0.5} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}

function Ground() {
  const nightMode = useContext(NightModeContext);
  return (
    <group>
      <mesh position={[0, -0.35, 0]} receiveShadow>
        <boxGeometry args={[48, 0.7, 44]} />
        <meshStandardMaterial color={nightMode ? "#26313a" : "#23352a"} roughness={1} />
      </mesh>
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <boxGeometry args={[47.8, 0.05, 43.8]} />
        <meshStandardMaterial color={nightMode ? "#45584a" : "#72b85d"} roughness={1} />
      </mesh>
    </group>
  );
}

function KfcRestaurant() {
  const nightMode = useContext(NightModeContext);

  const red = nightMode ? "#a92d28" : "#c9252b";
  const deepRed = nightMode ? "#741d1d" : "#9f171d";
  const white = nightMode ? "#e3e0d4" : "#f7f3e8";
  const concrete = nightMode ? "#59615c" : "#b9bdb0";
  const windowColor = nightMode ? "#8aa9b7" : "#527783";

  return (
    <group position={[8.25, 0.06, -10.2]} rotation={[0, Math.PI / 2, 0]}>
      {/* Site pad replaces the pond and creates a small restaurant lot. */}
      <mesh position={[0.15, 0.015, 0.35]} receiveShadow>
        <boxGeometry args={[4.9, 0.08, 5.15]} />
        <meshStandardMaterial color={concrete} roughness={1} />
      </mesh>

      {/* Restaurant body */}
      <group position={[-0.2, 0, -0.25]}>
        <mesh position={[0, 0.77, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.45, 1.48, 2.65]} />
          <meshStandardMaterial color={white} roughness={0.85} />
        </mesh>

        {/* Bold red fascia band */}
        <mesh position={[0, 1.32, 1.34]} castShadow>
          <boxGeometry args={[3.48, 0.48, 0.09]} />
          <meshStandardMaterial color={red} roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.32, -1.34]}>
          <boxGeometry args={[3.48, 0.48, 0.09]} />
          <meshStandardMaterial color={red} />
        </mesh>
        <mesh position={[1.74, 1.32, 0]}>
          <boxGeometry args={[0.09, 0.48, 2.68]} />
          <meshStandardMaterial color={red} />
        </mesh>
        <mesh position={[-1.74, 1.32, 0]}>
          <boxGeometry args={[0.09, 0.48, 2.68]} />
          <meshStandardMaterial color={red} />
        </mesh>

        {/* Flat roof and red roof edge */}
        <mesh position={[0, 1.57, 0]} castShadow>
          <boxGeometry args={[3.7, 0.16, 2.9]} />
          <meshStandardMaterial color={white} roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.49, 1.45]}>
          <boxGeometry args={[3.72, 0.1, 0.08]} />
          <meshStandardMaterial color={deepRed} />
        </mesh>

        {/* Front windows and entrance */}
        {[-1.05, -0.47, 0.22, 0.83].map((x, i) => (
          <mesh key={`kfc-front-window-${i}`} position={[x, 0.76, 1.337]}>
            <boxGeometry args={[i === 2 ? 0.42 : 0.48, 0.68, 0.035]} />
            <meshStandardMaterial
              color={i === 2 ? "#39463f" : windowColor}
              emissive={nightMode ? "#f3c56e" : "#000000"}
              emissiveIntensity={nightMode ? 0.8 : 0}
              metalness={0.12}
              roughness={0.3}
            />
          </mesh>
        ))}
        <mesh position={[1.34, 0.69, 1.345]}>
          <boxGeometry args={[0.28, 0.95, 0.045]} />
          <meshStandardMaterial color="#5b4637" />
        </mesh>
        <mesh position={[1.34, 0.69, 1.373]}>
          <boxGeometry args={[0.19, 0.78, 0.025]} />
          <meshStandardMaterial color={windowColor} roughness={0.3} />
        </mesh>
        <mesh position={[1.24, 0.69, 1.395]}>
          <sphereGeometry args={[0.025, 6, 6]} />
          <meshStandardMaterial color="#e5c77e" metalness={0.4} />
        </mesh>

        {/* Red-and-white striped awning */}
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={`kfc-awning-stripe-${i}`} position={[-1.48 + i * 0.37, 1.06, 1.42]}>
            <boxGeometry args={[0.19, 0.13, 0.25]} />
            <meshStandardMaterial color={i % 2 === 0 ? red : white} />
          </mesh>
        ))}
        <mesh position={[0, 1.0, 1.48]}>
          <boxGeometry args={[3.45, 0.055, 0.31]} />
          <meshStandardMaterial color={white} />
        </mesh>

        {/* Side service window */}
        <mesh position={[1.748, 0.82, -0.42]}>
          <boxGeometry args={[0.035, 0.42, 0.88]} />
          <meshStandardMaterial
            color={windowColor}
            emissive={nightMode ? "#ffd98c" : "#000000"}
            emissiveIntensity={nightMode ? 1 : 0}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[1.82, 1.08, -0.42]}>
          <boxGeometry args={[0.2, 0.08, 1.05]} />
          <meshStandardMaterial color={white} />
        </mesh>

        {/* Front signboard */}
        <mesh position={[-0.72, 1.83, 1.31]} castShadow>
          <boxGeometry args={[1.55, 0.42, 0.12]} />
          <meshStandardMaterial color={deepRed} emissive={nightMode ? red : "#000000"} emissiveIntensity={nightMode ? 0.35 : 0} />
        </mesh>
        <Html position={[-0.72, 1.83, 1.39]} transform distanceFactor={7} style={{ pointerEvents: "none" }}>
          <div style={{
            width: "112px",
            textAlign: "center",
            color: "#fff8e9",
            fontFamily: "Arial, Helvetica, sans-serif",
            fontWeight: 900,
            fontSize: "24px",
            letterSpacing: "2px",
            textShadow: "0 1px 2px rgba(0,0,0,.45)",
            lineHeight: 1,
          }}>
            CXS
            <div style={{ fontSize: "6px", letterSpacing: "1px", marginTop: "3px" }}>FRESHLY PREPARED</div>
          </div>
        </Html>

        {/* Small Colonel-style roof sign */}
        <mesh position={[1.08, 1.91, -0.15]} castShadow>
          <boxGeometry args={[0.58, 0.48, 0.14]} />
          <meshStandardMaterial color={red} />
        </mesh>
        <mesh position={[1.08, 1.91, -0.065]}>
          <boxGeometry args={[0.43, 0.32, 0.025]} />
          <meshStandardMaterial color={white} />
        </mesh>
        <mesh position={[1.08, 1.91, -0.045]}>
          <boxGeometry args={[0.31, 0.22, 0.02]} />
          <meshStandardMaterial color={deepRed} />
        </mesh>
      </group>

      {/* Drive-through lane along the restaurant's east side, clear of the main road. */}
      <mesh position={[2.16, 0.065, -0.05]} receiveShadow>
        <boxGeometry args={[0.78, 0.055, 3.55]} />
        <meshStandardMaterial color={nightMode ? "#414945" : "#737b73"} roughness={1} />
      </mesh>
      <mesh position={[2.16, 0.098, -0.05]}>
        <boxGeometry args={[0.045, 0.012, 3.15]} />
        <meshStandardMaterial color="#f5e8c5" />
      </mesh>

      {/* Drive-through menu board */}
      <group position={[2.14, 0, -1.18]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[0.14, 0.86, 0.56]} />
          <meshStandardMaterial color={deepRed} />
        </mesh>
        <mesh position={[0.078, 0.48, 0]}>
          <boxGeometry args={[0.025, 0.65, 0.43]} />
          <meshStandardMaterial color={nightMode ? "#f7d88e" : "#f5e9c8"} emissive={nightMode ? "#ffbd4a" : "#000000"} emissiveIntensity={nightMode ? 0.9 : 0} />
        </mesh>
        <mesh position={[0, 0.9, 0]}>
          <boxGeometry args={[0.2, 0.06, 0.64]} />
          <meshStandardMaterial color="#d9d7c9" />
        </mesh>
      </group>

      {/* Parking apron and painted bays in front of the restaurant */}
      <mesh position={[-0.05, 0.062, 2.1]} receiveShadow>
        <boxGeometry args={[3.8, 0.045, 1.3]} />
        <meshStandardMaterial color={nightMode ? "#4b534e" : "#8c9389"} roughness={1} />
      </mesh>
      {[-1.45, -0.5, 0.45, 1.4].map((x, i) => (
        <mesh key={`kfc-parking-line-${i}`} position={[x, 0.09, 2.1]}>
          <boxGeometry args={[0.025, 0.012, 1.08]} />
          <meshStandardMaterial color="#f3edcf" />
        </mesh>
      ))}

      {/* Tiny parked cars */}
      {[
        { x: -1.08, z: 2.12, color: "#d8ddd4" },
        { x: 0.82, z: 2.12, color: "#344c5a" },
      ].map((car, i) => (
        <group key={`kfc-car-${i}`} position={[car.x, 0.12, car.z]}>
          <mesh position={[0, 0.16, 0]} castShadow>
            <boxGeometry args={[0.48, 0.25, 0.78]} />
            <meshStandardMaterial color={car.color} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.31, -0.04]}>
            <boxGeometry args={[0.34, 0.16, 0.37]} />
            <meshStandardMaterial color="#8daeb5" roughness={0.25} />
          </mesh>
          {[-0.19, 0.19].flatMap((x) => [-0.24, 0.24].map((z) => (
            <mesh key={`${x}-${z}`} position={[x, 0.04, z]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.075, 0.075, 0.055, 8]} />
              <meshStandardMaterial color="#242927" />
            </mesh>
          )))}
        </group>
      ))}

      {/* Low shrubs at the corners */}
      {[
        [-2.12, -1.85], [-2.12, 1.55], [1.65, 1.55],
      ].map(([x, z], i) => (
        <group key={`kfc-shrub-${i}`} position={[x, 0.08, z]}>
          <mesh position={[0, 0.18, 0]} castShadow>
            <dodecahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial color={nightMode ? "#315b3d" : "#477e45"} roughness={1} />
          </mesh>
        </group>
      ))}

      {nightMode && (
        <>
          <pointLight position={[-0.2, 2.2, 1.8]} color="#ffd89a" intensity={1.25} distance={6} />
          <pointLight position={[2.0, 1.1, -0.2]} color="#fff0c0" intensity={0.65} distance={4} />
        </>
      )}
    </group>
  );
}

function AboutLandmark() {
  return (
    <group>
      <mesh position={[0, 0.55, 0]} castShadow>
        <cylinderGeometry args={[0.58, 0.75, 1.1, 8]} />
        <meshStandardMaterial color="#c3a77c" />
      </mesh>
      <mesh position={[0, 1.25, 0]} castShadow>
        <coneGeometry args={[0.7, 0.45, 8]} />
        <meshStandardMaterial color="#e3d2ae" />
      </mesh>
    </group>
  );
}

function WorldMenu({
  activeId,
  onSelect,
  nightMode,
  onToggleNight,
}: {
  activeId: string | null;
  onSelect: (id: string) => void;
  nightMode: boolean;
  onToggleNight: () => void;
}) {
  const items = [
    { id: "about" as const, label: "Info", Icon: Info, ariaLabel: "Information" },
    { id: "aviation" as const, label: "Aviation", Icon: Plane, ariaLabel: "Aviation" },
    { id: "technology" as const, label: "Technology", Icon: Code2, ariaLabel: "Technology" },
    { id: "projects" as const, label: "Projects", Icon: FolderKanban, ariaLabel: "Projects" },
  ];

  return (
    <Html fullscreen>
      {/* Fixed bottom navigation dock */}
      <nav
        aria-label="Main navigation"
        style={{
          position: "absolute",
          left: "50%",
          bottom: "max(14px, env(safe-area-inset-bottom))",
          transform: "translateX(-50%)",
          width: "min(94vw, 520px)",
          display: "flex",
          alignItems: "stretch",
          justifyContent: "space-between",
          gap: "4px",
          padding: "7px",
          borderRadius: "25px",
          background: "rgba(24,37,29,.96)",
          border: "1px solid rgba(177,208,166,.24)",
          boxShadow: "0 8px 28px rgba(0,0,0,.28)",
          backdropFilter: "blur(12px)",
          pointerEvents: "auto",
          fontFamily: "Arial, Helvetica, sans-serif",
          boxSizing: "border-box",
        }}
      >
        {items.map((item) => {
          const selected = activeId === item.id;
          const Icon = item.Icon;
          return (
            <button
              key={item.id}
              type="button"
              aria-label={item.ariaLabel}
              aria-current={selected ? "page" : undefined}
              onClick={() => onSelect(item.id)}
              style={{
                flex: "1 1 0",
                minWidth: 0,
                minHeight: "62px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "4px",
                padding: "7px 3px",
                border: selected
                  ? "1px solid rgba(177,208,166,.55)"
                  : "1px solid transparent",
                borderRadius: "19px",
                background: selected
                  ? "rgba(177,208,166,.20)"
                  : "transparent",
                color: selected ? "#d9e8d2" : "#f3f4ec",
                fontSize: "11px",
                fontWeight: selected ? 700 : 500,
                lineHeight: 1.15,
                whiteSpace: "nowrap",
                cursor: "pointer",
                touchAction: "manipulation",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              <Icon
                aria-hidden="true"
                size={21}
                strokeWidth={1.9}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Day/night toggle remains separate in the top-right */}
      <button
        type="button"
        onClick={onToggleNight}
        aria-pressed={nightMode}
        aria-label={nightMode ? "Switch to daytime" : "Switch to nighttime"}
        style={{
          position: "absolute",
          top: "max(18px, env(safe-area-inset-top))",
          right: "max(18px, env(safe-area-inset-right))",
          pointerEvents: "auto",
          border: "1px solid rgba(255,255,255,.28)",
          borderRadius: "999px",
          padding: "11px 16px",
          background: "rgba(24,37,29,.94)",
          color: "#f3f4ec",
          fontSize: "13px",
          fontWeight: 600,
          boxShadow: "0 4px 18px rgba(0,0,0,.25)",
          backdropFilter: "blur(8px)",
          touchAction: "manipulation",
          cursor: "pointer",
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        {nightMode ? "☀ Day" : "☾ Night"}
      </button>
    </Html>
  );
}


type CityWeather = {
  condition: "clear" | "cloudy" | "rain" | "storm" | "snow" | "fog";
  cloudCover: number;
  windSpeed: number;
  windDirection: number;
  visibility: number;
  flightCategory: string;
  rawOb: string;
  observedAt: string;
  temperatureC: number | null;
};

function makeCloudTexture(seed: number) {
  // Broad, soft cloud fields built from layered value-noise. The low-frequency
  // shapes create large cloud masses instead of tiny speckles or streaks.
  const size = 512;
  const pixels = new Uint8Array(size * size * 4);
  let state = seed * 9301 + 49297;
  const random = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };

  const makeField = (cells: number) => {
    const values = Array.from({ length: cells + 1 }, () =>
      Array.from({ length: cells + 1 }, () => random()),
    );
    return (u: number, v: number) => {
      // Clamp the sample to the final valid cell. At u/v === 1,
      // floor(cells) would otherwise index one past the noise grid.
      const x = THREE.MathUtils.clamp(u, 0, 1) * cells;
      const y = THREE.MathUtils.clamp(v, 0, 1) * cells;
      const x0 = Math.min(Math.floor(x), cells - 1);
      const y0 = Math.min(Math.floor(y), cells - 1);
      const tx = x - x0;
      const ty = y - y0;
      const sx = tx * tx * (3 - 2 * tx);
      const sy = ty * ty * (3 - 2 * ty);
      const a = THREE.MathUtils.lerp(values[y0][x0], values[y0][x0 + 1], sx);
      const b = THREE.MathUtils.lerp(values[y0 + 1][x0], values[y0 + 1][x0 + 1], sx);
      return THREE.MathUtils.lerp(a, b, sy);
    };
  };

  const broad = makeField(5);
  const medium = makeField(11);
  const detail = makeField(23);
  const fine = makeField(47);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / (size - 1);
      const v = y / (size - 1);
      const shape = broad(u, v) * 0.62 + medium(u, v) * 0.25 + detail(u, v) * 0.10 + fine(u, v) * 0.03;
      // Keep the cloud bodies broad and connected; soften only their outer edges.
      const body = THREE.MathUtils.smoothstep(shape, 0.47, 0.64);
      const underside = THREE.MathUtils.smoothstep(shape, 0.56, 0.72);
      const alpha = THREE.MathUtils.clamp(body * 0.88 + underside * 0.08, 0, 0.88);
      const shade = Math.round(225 + underside * 22);
      const index = (y * size + x) * 4;
      pixels[index] = shade;
      pixels[index + 1] = shade + 2;
      pixels[index + 2] = Math.min(255, shade + 5);
      pixels[index + 3] = Math.round(alpha * 255);
    }
  }

  const texture = new THREE.DataTexture(pixels, size, size, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

function WeatherEffects({ weather }: { weather: CityWeather | null }) {
  const cloudsRef = useRef<THREE.Group>(null);
  const cloudTextures = useMemo(() => [
    makeCloudTexture(11), makeCloudTexture(23), makeCloudTexture(37),
    makeCloudTexture(51), makeCloudTexture(67), makeCloudTexture(83),
  ], []);
  const rainGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(650 * 3);
    for (let i = 0; i < 650; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 54;
      positions[i * 3 + 1] = Math.random() * 24;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 48;
    }
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geometry;
  }, []);

  const isRain = weather?.condition === "rain" || weather?.condition === "storm";
  const isSnow = weather?.condition === "snow";
  const hasPrecipitation = isRain || isSnow;
  const cloudCover = weather?.cloudCover ?? 0;
  const coverage = THREE.MathUtils.clamp((cloudCover - 12) / 88, 0, 1);
  const stormy = weather?.condition === "storm" || isRain;
  const cloudTint = stormy ? "#78868e" : weather?.condition === "snow" ? "#dce4e8" : "#bfcbd0";
  const cloudOpacity = THREE.MathUtils.lerp(0.12, stormy ? 0.82 : 0.72, coverage);
  const windDrift = THREE.MathUtils.clamp((weather?.windSpeed ?? 5) / 80, 0.015, 0.16);

  useFrame((_, delta) => {
    if (cloudsRef.current) {
      cloudsRef.current.position.x += delta * windDrift * 0.42;
      if (cloudsRef.current.position.x > 32) cloudsRef.current.position.x = -32;
    }
    if (hasPrecipitation) {
      const position = rainGeometry.getAttribute("position") as THREE.BufferAttribute;
      const values = position.array as Float32Array;
      const fallSpeed = isSnow ? 2.1 : 19;
      const wind = ((weather?.windDirection ?? 270) / 360) * (isSnow ? 1.1 : 3.2);
      for (let i = 0; i < position.count; i++) {
        values[i * 3] += delta * wind;
        values[i * 3 + 1] -= delta * fallSpeed;
        if (values[i * 3 + 1] < 0) {
          values[i * 3 + 1] = 18 + Math.random() * 8;
          values[i * 3] = (Math.random() - 0.5) * 54;
          values[i * 3 + 2] = (Math.random() - 0.5) * 48;
        }
      }
      position.needsUpdate = true;
    }
  });

  const foggy = weather?.condition === "fog" ||
    weather?.flightCategory === "IFR" ||
    weather?.flightCategory === "LIFR" ||
    (weather?.visibility ?? 10) < 3;

  return (
    <>
      {cloudCover >= 18 && (
        <group ref={cloudsRef}>
          {cloudTextures.map((texture, i) => {
            const positions: [number, number, number][] = [
              [-17, 16.5, -13], [5, 17.0, -17], [21, 16.2, -2],
              [-8, 16.8, 8], [15, 16.4, 16], [-23, 16.7, 14],
            ];
            const scales: [number, number, number][] = [
              [34, 1, 25], [32, 1, 23], [31, 1, 22],
              [34, 1, 25], [30, 1, 22], [33, 1, 24],
            ];
            return (
              <mesh
                key={`weather-cloud-bank-${i}`}
                position={positions[i]}
                rotation={[-Math.PI / 2, 0, (i % 2 ? 0.16 : -0.12)]}
                scale={scales[i]}
                renderOrder={2}
              >
                <planeGeometry args={[1, 1]} />
                <meshBasicMaterial
                  map={texture}
                  color={cloudTint}
                  transparent
                  opacity={cloudOpacity * (i % 3 === 0 ? 1 : 0.88)}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                  toneMapped={false}
                />
              </mesh>
            );
          })}
        </group>
      )}

      {hasPrecipitation && (
        <points geometry={rainGeometry}>
          <pointsMaterial
            color={isSnow ? "#f4f7fa" : "#b8d8e8"}
            size={isSnow ? 0.095 : 0.045}
            transparent
            opacity={isSnow ? 0.82 : 0.55}
            sizeAttenuation
            depthWrite={false}
          />
        </points>
      )}

      {foggy && (
        <fog
          attach="fog"
          args={[
            "#aebbc0",
            weather?.flightCategory === "LIFR" ? 5 : 9,
            weather?.flightCategory === "LIFR" ? 28 : 48,
          ]}
        />
      )}
    </>
  );
}

export default function World({ onSelect, activeId, nightMode, onToggleNight }: WorldProps) {
  const [weather, setWeather] = useState<CityWeather | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadWeather = async () => {
      try {
        const response = await fetch("/api/metar", { cache: "no-store" });
        if (!response.ok) throw new Error("METAR request failed");
        const data = (await response.json()) as CityWeather;
        if (!cancelled) setWeather(data);
      } catch (error) {
        console.error("Unable to load KSDF METAR:", error);
      }
    };

    loadWeather();
    const interval = window.setInterval(loadWeather, 15 * 60 * 1000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);

  const isStorm = weather?.condition === "storm";
  const isHeavyCloud = (weather?.cloudCover ?? 0) >= 75 || ["rain", "storm", "snow", "fog"].includes(weather?.condition ?? "clear");
  const skyColor = isStorm
    ? (nightMode ? "#18232e" : "#78848a")
    : isHeavyCloud
      ? (nightMode ? "#17232e" : "#a4b0b1")
      : (nightMode ? "#101b27" : "#b9c9b5");

  return (
    <NightModeContext.Provider value={nightMode}>
      <>
      <color attach="background" args={[skyColor]} />
      <WeatherEffects weather={weather} />
      <group>
      <hemisphereLight
        args={[
          nightMode ? "#7c9fc9" : (isHeavyCloud ? "#b8c3c5" : "#e5f0ff"),
          nightMode ? "#27352d" : "#64775f",
          nightMode ? 0.75 : (isHeavyCloud ? 1.1 : 1.65),
        ]}
      />
      <ambientLight
        intensity={nightMode ? 0.55 : (isHeavyCloud ? 0.62 : 0.8)}
        color={nightMode ? "#9bb5e8" : (isHeavyCloud ? "#d3dadd" : "#ffffff")}
      />
      <directionalLight
        position={[-18, 28, 12]}
        intensity={nightMode ? 0.9 : (isHeavyCloud ? 0.9 : 2.2)}
        color={nightMode ? "#9bbcff" : (isHeavyCloud ? "#c7d0d2" : "#fff3d8")}
        castShadow
      />
      {nightMode && (
        <>
          <pointLight position={[-3, 8, 1]} color="#ffd99a" intensity={18} distance={32} decay={2} />
          <pointLight position={[7, 6, -7]} color="#a9cfff" intensity={12} distance={28} decay={2} />
          <pointLight position={[0, 5, 12]} color="#ffd99a" intensity={10} distance={24} decay={2} />
        </>
      )}
      <Ground />
      <City />
      <KfcRestaurant />
      <Airport />
      <BaseballPark />
      <BusStop />
      <Traffic />
      <WorldMenu
        activeId={activeId}
        onSelect={onSelect}
        nightMode={nightMode}
        onToggleNight={onToggleNight}
      />

      <Interactive
        id="aviation"
        position={[-7.0, 0.12, -5.0]}
        activeId={activeId}
        onSelect={onSelect}
      >
        <mesh>
          <boxGeometry args={[3.6, 0.05, 2.9]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
      </Interactive>

      <Interactive
        id="technology"
        position={[16, 0.1, 1]}
        activeId={activeId}
        onSelect={onSelect}
      >
        <Building width={3} depth={3} height={4.2} color="#81978a" seed={3} />
      </Interactive>

      <Interactive
        id="projects"
        position={[16, 0.1, 9]}
        activeId={activeId}
        onSelect={onSelect}
      >
        <Building width={3.2} depth={3} height={3} color="#91a28d" seed={2} />
      </Interactive>

      <Interactive
        id="about"
        position={[0, 0.1, 18]}
        activeId={activeId}
        onSelect={onSelect}
      >
        <AboutLandmark />
      </Interactive>

      <AnimatedAirplane onSelect={onSelect} startOffset={0} runwayIndex={0} />
      <AnimatedAirplane onSelect={onSelect} startOffset={23} runwayIndex={1} />
      </group>
      </>
    </NightModeContext.Provider>
  );
}
