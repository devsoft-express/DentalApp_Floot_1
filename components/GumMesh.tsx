import { useMemo, useEffect, useRef } from "react";
import * as THREE from "three";
import { useGumGeometry } from "../helpers/useGumGeometry";
import { useProceduralGumGeometry } from "./GumMeshFallback";

interface GumMeshProps {
  isUpper: boolean;
  enableTransform?: boolean;
  onMeshReady?: (mesh: THREE.Mesh) => void;
  overrideTransform?: {
    position: [number, number, number];
    rotation: [number, number, number];
    scale: [number, number, number];
  };
  className?: string;
  onClick?: () => void;
  isSelected?: boolean;
}

export const GumMesh = ({
  isUpper,
  enableTransform = false,
  overrideTransform,
  onClick,
  isSelected,
  onMeshReady,
}: GumMeshProps) => {
  const gumType = isUpper ? 'upper' : 'lower';
  const { data, isFetching } = useGumGeometry(gumType);
  const meshRef = useRef<THREE.Mesh>(null);
  const proceduralGeometry = useProceduralGumGeometry();

  // Notify parent when mesh is ready
  useEffect(() => {
    if (meshRef.current && onMeshReady) {
      onMeshReady(meshRef.current);
    }
  }, [onMeshReady]);

  const geometry = useMemo(() => {
    // If we have valid data from the DB, construct BufferGeometry
    if (data && data.positions && data.positions.length > 0 && data.indices && data.indices.length > 0) {
      const bufferGeometry = new THREE.BufferGeometry();
      
      // Convert standard array to Float32Array for positions
      const vertices = new Float32Array(data.positions);
      bufferGeometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
      
      // Set indices
      bufferGeometry.setIndex(data.indices);
      
      // Compute normals for proper lighting
      bufferGeometry.computeVertexNormals();
      
      return bufferGeometry;
    }

    // Fallback to procedural geometry
    return proceduralGeometry;
  }, [data, proceduralGeometry]);

  // Determine final transform
  // Priority: overrideTransform (user transforms) > database transforms > procedural defaults
  console.log(`[GumMesh] ${gumType} gum received overrideTransform prop:`, overrideTransform);
  console.log(`[GumMesh] ${gumType} gum DB data:`, {
    position: data?.position,
    rotation: data?.rotation,
    scale: data?.scale,
  });

  let finalPosition: [number, number, number];
  let finalRotation: [number, number, number];
  let finalScale: [number, number, number];

  if (overrideTransform) {
    // Use override transform (from user interaction or transform map)
    console.log(`[GumMesh] ${gumType} gum: Using overrideTransform`);
    finalPosition = overrideTransform.position;
    finalRotation = overrideTransform.rotation;
    finalScale = overrideTransform.scale;
  } else if (data?.position || data?.rotation || data?.scale) {
    // Use database transforms directly (they are absolute values, not relative offsets)
    console.log(`[GumMesh] ${gumType} gum: Using database transforms directly`);
    finalPosition = data?.position ? [data.position[0], data.position[1], data.position[2]] : [0, 0, 0];
    finalRotation = data?.rotation ? [data.rotation[0], data.rotation[1], data.rotation[2]] : [0, 0, 0];
    finalScale = data?.scale ? data.scale as [number, number, number] : [1, 1, 1];
  } else {
    // Fall back to procedural defaults when no data exists
    console.log(`[GumMesh] ${gumType} gum: Using procedural defaults`);
    const baseYPosition = isUpper ? 1.5 : -1.5;
    const baseXRotation = isUpper ? Math.PI / 2 : -Math.PI / 2;

    finalPosition = [0, baseYPosition, 0];
    finalRotation = [baseXRotation, 0, 0];
    finalScale = [1, 1, 1];
  }

  console.log(`[GumMesh] ${gumType} gum final transform to be applied to mesh:`, {
    finalPosition,
    finalRotation,
    finalScale,
  });

  // Cleanup geometry when component unmounts or geometry changes
  useEffect(() => {
    return () => {
      // We don't dispose proceduralGeometry here as it is managed by the custom hook
      if (geometry !== proceduralGeometry) {
        geometry.dispose();
      }
    };
  }, [geometry, proceduralGeometry]);

  if (isFetching && !data) {
    // Return a simple placeholder or null while loading initial data
    const baseYPosition = isUpper ? 1.5 : -1.5;
    const baseXRotation = isUpper ? Math.PI / 2 : -Math.PI / 2;
    
    return (
      <mesh
        position={[0, baseYPosition, 0]}
        rotation={[baseXRotation, 0, 0]}
      >
        <boxGeometry args={[4, 4, 0.5]} />
        <meshBasicMaterial wireframe color="#cccccc" opacity={0.3} transparent />
      </mesh>
    );
  }

  // Wrap in group to apply transformations properly
  return (
    <group
      position={finalPosition}
      rotation={finalRotation}
      scale={finalScale}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      <mesh
        ref={meshRef}
        geometry={geometry}
        position={[0, 0, 0]}
        rotation={[0, 0, 0]}
        receiveShadow
      >
        <meshStandardMaterial
          color={isSelected ? "#ff707c" : "#FF8B94"}
          roughness={0.6}
          metalness={0.0}
          side={THREE.DoubleSide}
          emissive={isSelected ? "#401010" : "#000000"}
        />
      </mesh>
    </group>
  );
};