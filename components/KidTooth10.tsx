import { useMemo, useState } from "react";
import * as THREE from "three";
import { ThreeEvent } from "@react-three/fiber";

/* Placeholder rectangle geometry - replace with actual tooth data */
const positions = new Float32Array([
  -0.1, -0.15, -0.075, // 0: bottom back left
  0.1, -0.15, -0.075,  // 1: bottom back right
  0.1, 0.15, -0.075,   // 2: top back right
  -0.1, 0.15, -0.075,  // 3: top back left
  -0.1, -0.15, 0.075,  // 4: bottom front left
  0.1, -0.15, 0.075,   // 5: bottom front right
  0.1, 0.15, 0.075,    // 6: top front right
  -0.1, 0.15, 0.075,   // 7: top front left
]);

const indices: number[] = [
  // Back face
  0, 1, 2, 0, 2, 3,
  // Front face
  4, 6, 5, 4, 7, 6,
  // Left face
  0, 3, 7, 0, 7, 4,
  // Right face
  1, 5, 6, 1, 6, 2,
  // Bottom face
  0, 4, 5, 0, 5, 1,
  // Top face
  3, 2, 6, 3, 6, 7,
];

// Example format:
// const positions = new Float32Array([
//   -3.249773783409182e-8, -0.12911207973957062, 0.12951910495758057,
//   // ... more vertices
// ]);
// const indices: number[] = [0, 1, 2, 3, 4, 5, ...];

interface KidTooth10Props {
  isSelected?: boolean;
  color?: string;
  onClick?: (e: ThreeEvent<MouseEvent>) => void;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

export const KidTooth10 = ({
  isSelected = false,
  color = "#ffffff",
  onClick,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: KidTooth10Props) => {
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