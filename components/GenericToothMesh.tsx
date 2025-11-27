import { useMemo, useState } from "react";
import * as THREE from "three";
import { ThreeEvent } from "@react-three/fiber";

interface GenericToothMeshProps {
  positions: number[];
  indices: number[];
  isSelected?: boolean;
  color?: string;
  onClick?: (e: ThreeEvent<MouseEvent>) => void;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

export const GenericToothMesh = ({
  positions,
  indices,
  isSelected = false,
  color = "#ffffff",
  onClick,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: GenericToothMeshProps) => {
  const [hovered, setHovered] = useState(false);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (onClick) onClick(e);
  };

  const geometry = useMemo(() => {
    if (!positions.length || !indices.length) {
      console.warn("GenericToothMesh: Empty positions or indices provided");
      return null;
    }

    const geo = new THREE.BufferGeometry();
    
    // Convert to typed arrays for better performance
    const positionsArray = new Float32Array(positions);
    const indicesArray = new Uint16Array(indices);
    
    geo.setAttribute("position", new THREE.BufferAttribute(positionsArray, 3));
    geo.setIndex(new THREE.BufferAttribute(indicesArray, 1));
    geo.computeVertexNormals();
    geo.center();
    
    return geo;
  }, [positions, indices]);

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