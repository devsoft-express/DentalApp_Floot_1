import { useMemo, useState } from "react";
import * as THREE from "three";
import { ThreeEvent } from "@react-three/fiber";

// Paste your data below (lower = mandibula jos, upper = mandibula sus)
const caninePositions = new Float32Array([
  /* canine lower positions */
]);
const canineIndices: number[] = [
  /* canine lower indices */
];

const canineUpperPositions = new Float32Array([
  /* canine upper positions */
]);
const canineUpperIndices: number[] = [
  /* canine upper indices */
];

interface CanineMeshProps {
  isUpper: boolean;
  isSelected?: boolean;
  color?: string;
  onClick?: (e: ThreeEvent<MouseEvent>) => void;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

export const CanineMesh = ({
  isUpper,
  isSelected = false,
  color = "#ffffff",
  onClick,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: CanineMeshProps) => {
  const [hovered, setHovered] = useState(false);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (onClick) onClick(e);
  };

  // Build BufferGeometry from provided position/index arrays
  const buildGeometryFromData = (
    positions: Float32Array,
    indices: number[],
  ): THREE.BufferGeometry | null => {
    if (!positions?.length || !indices?.length) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    geo.center();
    return geo;
  };

  const lowerGeoData = useMemo(
    () => buildGeometryFromData(caninePositions, canineIndices),
    [],
  );
  const upperGeoData = useMemo(
    () => buildGeometryFromData(canineUpperPositions, canineUpperIndices),
    [],
  );

  const geometry = useMemo(() => {
    const geo = isUpper ? upperGeoData : lowerGeoData;
    return geo ? geo.clone() : null;
  }, [isUpper, upperGeoData, lowerGeoData]);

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