import { useMemo, useState } from "react";
import * as THREE from "three";
import { ThreeEvent } from "@react-three/fiber";

/* Placeholder rectangle geometry - replace with actual tooth data */
const positions = new Float32Array([
  -0.1, -0.15, -0.075, // 0: bottom-left-back
  0.1, -0.15, -0.075,  // 1: bottom-right-back
  0.1, 0.15, -0.075,   // 2: top-right-back
  -0.1, 0.15, -0.075,  // 3: top-left-back
  -0.1, -0.15, 0.075,  // 4: bottom-left-front
  0.1, -0.15, 0.075,   // 5: bottom-right-front
  0.1, 0.15, 0.075,    // 6: top-right-front
  -0.1, 0.15, 0.075,   // 7: top-left-front
]);

const indices: number[] = [
  // Back face
  0, 1, 2, 0, 2, 3,
  // Front face
  4, 6, 5, 4, 7, 6,
  // Left face
  0, 4, 7, 0, 7, 3,
  // Right face
  1, 2, 6, 1, 6, 5,
  // Bottom face
  0, 5, 1, 0, 4, 5,
  // Top face
  3, 6, 2, 3, 7, 6,
];

// Example format:
// const positions = new Float32Array([
//   -3.249773783409182e-8, -0.12911207973957062, 0.12951910495758057,
//   // ... more vertices
// ]);
// const indices: number[] = [0, 1, 2, 3, 4, 5, ...];

interface KidTooth17Props {
  isSelected?: boolean;
  color?: string;
  onClick?: (e: ThreeEvent<MouseEvent>) => void;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

export const KidTooth17 = ({
  isSelected = false,
  color = "#ffffff",
  onClick,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: KidTooth17Props) => {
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