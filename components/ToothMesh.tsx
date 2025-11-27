import { Tooth1 } from "./Tooth1";
import { Tooth2 } from "./Tooth2";
import { Tooth3 } from "./Tooth3";
import { Tooth4 } from "./Tooth4";
import { Tooth5 } from "./Tooth5";
import { Tooth6 } from "./Tooth6";
import { Tooth7 } from "./Tooth7";
import { Tooth8 } from "./Tooth8";
import { Tooth9 } from "./Tooth9";
import { Tooth10 } from "./Tooth10";
import { Tooth11 } from "./Tooth11";
import { Tooth12 } from "./Tooth12";
import { Tooth13 } from "./Tooth13";
import { Tooth14 } from "./Tooth14";
import { Tooth15 } from "./Tooth15";
import { Tooth16 } from "./Tooth16";
import { Tooth17 } from "./Tooth17";
import { Tooth18 } from "./Tooth18";
import { Tooth19 } from "./Tooth19";
import { Tooth20 } from "./Tooth20";
import { Tooth21 } from "./Tooth21";
import { Tooth22 } from "./Tooth22";
import { Tooth23 } from "./Tooth23";
import { Tooth24 } from "./Tooth24";
import { Tooth25 } from "./Tooth25";
import { Tooth26 } from "./Tooth26";
import { Tooth27 } from "./Tooth27";
import { Tooth28 } from "./Tooth28";
import { Tooth29 } from "./Tooth29";
import { Tooth30 } from "./Tooth30";
import { Tooth31 } from "./Tooth31";
import { Tooth32 } from "./Tooth32";
import { KidTooth1 } from "./KidTooth1";
import { KidTooth2 } from "./KidTooth2";
import { KidTooth3 } from "./KidTooth3";
import { KidTooth4 } from "./KidTooth4";
import { KidTooth5 } from "./KidTooth5";
import { KidTooth6 } from "./KidTooth6";
import { KidTooth7 } from "./KidTooth7";
import { KidTooth8 } from "./KidTooth8";
import { KidTooth9 } from "./KidTooth9";
import { KidTooth10 } from "./KidTooth10";
import { KidTooth11 } from "./KidTooth11";
import { KidTooth12 } from "./KidTooth12";
import { KidTooth13 } from "./KidTooth13";
import { KidTooth14 } from "./KidTooth14";
import { KidTooth15 } from "./KidTooth15";
import { KidTooth16 } from "./KidTooth16";
import { KidTooth17 } from "./KidTooth17";
import { KidTooth18 } from "./KidTooth18";
import { KidTooth19 } from "./KidTooth19";
import { KidTooth20 } from "./KidTooth20";
import { ThreeEvent } from "@react-three/fiber";
import { GenericToothMesh } from "./GenericToothMesh";
import { useRef, useEffect } from "react";
import * as THREE from "three";

interface ToothMeshProps {
  geometryData?: {
    positions: number[];
    indices: number[];
    position?: number[] | null;
    rotation?: number[] | null;
    scale?: number[] | null;
  };
  toothNumber: number;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
  isSelected?: boolean;
  color?: string;
  onClick?: () => void;
  isKidMode?: boolean;
  onMeshReady?: (mesh: THREE.Mesh) => void;
}

export const ToothMesh = ({
  geometryData,
  toothNumber,
  position,
  rotation = [0, 0, 0],
  scale = [1, 1, 1],
  isSelected = false,
  color = "#ffffff",
  onClick,
  isKidMode = false,
  onMeshReady,
}: ToothMeshProps) => {
  const meshRef = useRef<THREE.Mesh>(null);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (onClick) {
      onClick();
    }
  };

  // Notify parent when mesh is ready
  useEffect(() => {
    if (meshRef.current && onMeshReady) {
      onMeshReady(meshRef.current);
    }
  }, [onMeshReady]);

  // If geometryData is provided, use GenericToothMesh
  // Position, rotation, and scale are already provided from parent (with transforms applied)
  if (geometryData) {
    return (
      <group
        position={position}
        rotation={rotation}
        scale={scale}
      >
        <GenericToothMesh
          positions={geometryData.positions}
          indices={geometryData.indices}
          isSelected={isSelected}
          color={color}
          onClick={handleClick}
          position={[0, 0, 0]}
          rotation={[0, 0, 0]}
        />
      </group>
    );
  }

  const commonProps = {
    isSelected,
    color,
    onClick: handleClick,
    position,
    rotation,
    scale,
  };

  // Fallback to hardcoded tooth components for backward compatibility
  // Kid mode: use KidTooth1-20
  if (isKidMode) {
    if (toothNumber > 20) {
      return null;
    }

    switch (toothNumber) {
      case 1:
        return <KidTooth1 {...commonProps} />;
      case 2:
        return <KidTooth2 {...commonProps} />;
      case 3:
        return <KidTooth3 {...commonProps} />;
      case 4:
        return <KidTooth4 {...commonProps} />;
      case 5:
        return <KidTooth5 {...commonProps} />;
      case 6:
        return <KidTooth6 {...commonProps} />;
      case 7:
        return <KidTooth7 {...commonProps} />;
      case 8:
        return <KidTooth8 {...commonProps} />;
      case 9:
        return <KidTooth9 {...commonProps} />;
      case 10:
        return <KidTooth10 {...commonProps} />;
      case 11:
        return <KidTooth11 {...commonProps} />;
      case 12:
        return <KidTooth12 {...commonProps} />;
      case 13:
        return <KidTooth13 {...commonProps} />;
      case 14:
        return <KidTooth14 {...commonProps} />;
      case 15:
        return <KidTooth15 {...commonProps} />;
      case 16:
        return <KidTooth16 {...commonProps} />;
      case 17:
        return <KidTooth17 {...commonProps} />;
      case 18:
        return <KidTooth18 {...commonProps} />;
      case 19:
        return <KidTooth19 {...commonProps} />;
      case 20:
        return <KidTooth20 {...commonProps} />;
      default:
        return null;
    }
  }

  // Adult mode: use Tooth1-32
  switch (toothNumber) {
    case 1:
      return <Tooth1 {...commonProps} />;
    case 2:
      return <Tooth2 {...commonProps} />;
    case 3:
      return <Tooth3 {...commonProps} />;
    case 4:
      return <Tooth4 {...commonProps} />;
    case 5:
      return <Tooth5 {...commonProps} />;
    case 6:
      return <Tooth6 {...commonProps} />;
    case 7:
      return <Tooth7 {...commonProps} />;
    case 8:
      return <Tooth8 {...commonProps} />;
    case 9:
      return <Tooth9 {...commonProps} />;
    case 10:
      return <Tooth10 {...commonProps} />;
    case 11:
      return <Tooth11 {...commonProps} />;
    case 12:
      return <Tooth12 {...commonProps} />;
    case 13:
      return <Tooth13 {...commonProps} />;
    case 14:
      return <Tooth14 {...commonProps} />;
    case 15:
      return <Tooth15 {...commonProps} />;
    case 16:
      return <Tooth16 {...commonProps} />;
    case 17:
      return <Tooth17 {...commonProps} />;
    case 18:
      return <Tooth18 {...commonProps} />;
    case 19:
      return <Tooth19 {...commonProps} />;
    case 20:
      return <Tooth20 {...commonProps} />;
    case 21:
      return <Tooth21 {...commonProps} />;
    case 22:
      return <Tooth22 {...commonProps} />;
    case 23:
      return <Tooth23 {...commonProps} />;
    case 24:
      return <Tooth24 {...commonProps} />;
    case 25:
      return <Tooth25 {...commonProps} />;
    case 26:
      return <Tooth26 {...commonProps} />;
    case 27:
      return <Tooth27 {...commonProps} />;
    case 28:
      return <Tooth28 {...commonProps} />;
    case 29:
      return <Tooth29 {...commonProps} />;
    case 30:
      return <Tooth30 {...commonProps} />;
    case 31:
      return <Tooth31 {...commonProps} />;
    case 32:
      return <Tooth32 {...commonProps} />;
    default:
      return null;
  }
};