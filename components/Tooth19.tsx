import { useMemo, useState } from "react";
import * as THREE from "three";
import { ThreeEvent } from "@react-three/fiber";

/* Placeholder rectangle geometry - replace with actual tooth data */
const positions = new Float32Array([
  -0.1, -0.15, -0.075,
  0.1, -0.15, -0.075,
  0.1, 0.15, -0.075,
  -0.1, 0.15, -0.075,
  -0.1, -0.15, 0.075,
  0.1, -0.15, 0.075,
  0.1, 0.15, 0.075,
  -0.1, 0.15, 0.075,
]);

const indices: number[] = [
  4, 5, 6, 4, 6, 7,
  1, 0, 3, 1, 3, 2,
  3, 7, 6, 3, 6, 2,
  0, 1, 5, 0, 5, 4,
  1, 2, 6, 1, 6, 5,
  0, 4, 7, 0, 7, 3,
];

// Example format:
// const positions = new Float32Array([
//   -3.249773783409182e-8, -0.12911207973957062, 0.12951910495758057,
//   // ... more vertices
// ]);
// const indices: number[] = [0, 1, 2, 3, 4, 5, ...];

interface Tooth19Props {
  isSelected?: boolean;
  color?: string;
  onClick?: (e: ThreeEvent<MouseEvent>) => void;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

export const Tooth19 = ({
  isSelected = false,
  color = "#ffffff",
  onClick,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: Tooth19Props) => {
  const [hovered, setHovered] = useState(false);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (onClick) onClick(e);
  };

  const geometry = useMemo(() => {
    if (!positions.length || !indices.length) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    geo.center();
    return geo;
  }, []);

  if (!geometry) {
    return null;
  }

  return (
    <mesh
      geometry={geometry}
      position={position}
      rotation={rotation}
      castShadow
      receiveShadow
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
      }}
      scale={0.5}
    >
      <meshStandardMaterial
        color={isSelected ? "#5aa9ef" : color}
        emissive={hovered ? "#e6e6e6" : "#000"}
        emissiveIntensity={hovered ? 0.12 : 0}
        roughness={0.25}
        metalness={0.05}
      />
    </mesh>
  );
};