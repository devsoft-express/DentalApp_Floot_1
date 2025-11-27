import { useEffect, useCallback, useRef } from "react";
import * as THREE from "three";
import { ToothMesh } from "./ToothMesh";
import { GumMesh } from "./GumMesh";
import { useAllToothGeometries } from "../helpers/toothGeometryHooks";
import { useGumGeometry } from "../helpers/useGumGeometry";
import { sequentialToIso3950 } from "../helpers/iso3950Mapper";
import { TransformControlsWrapper } from "./TransformControlsWrapper";
import { ToothNumber } from "../helpers/iso3950ToothNumbers";
import { GumType } from "./GumGeometryEditorPanel";

interface ProceduralDentalModelProps {
  onToothMeshReady?: (toothNumber: ToothNumber, mesh: THREE.Mesh) => void;
  onGumMeshReady?: (gumType: GumType, mesh: THREE.Mesh) => void;
  selectedTooth: number | null; // Sequential tooth number
  selectedToothIso: ToothNumber | null; // ISO 3950 tooth number
  selectedGum: GumType | null;
  onGumClick: (gumType: GumType) => void;
  toothColors: Record<number, string>;
  onToothClick: (toothNumber: number) => void;
  defaultToothColor: string;
  isKidMode?: boolean;
  isEditMode?: boolean;
  transformMode?: 'translate' | 'rotate' | 'scale' | null;
  onTransformChange?: (transform: {
    position: [number, number, number];
    rotation: [number, number, number];
    scale: [number, number, number];
  }) => void;
  toothTransforms: Map<ToothNumber, {
    position: [number, number, number];
    rotation: [number, number, number];
    scale: [number, number, number];
  }>;
  gumTransforms: Map<GumType, {
    position: [number, number, number];
    rotation: [number, number, number];
    scale: [number, number, number];
  }>;
  className?: string;
}

export const ProceduralDentalModel = ({
  onToothMeshReady,
  onGumMeshReady,
  selectedTooth,
  selectedToothIso,
  selectedGum,
  onGumClick,
  toothColors,
  onToothClick,
  defaultToothColor,
  isKidMode = false,
  isEditMode = false,
  transformMode = null,
  onTransformChange,
  toothTransforms,
  gumTransforms,
}: ProceduralDentalModelProps) => {
  const totalTeeth = isKidMode ? 20 : 32;
  const teethPerJaw = isKidMode ? 10 : 16;

  // Load tooth geometries from database
  const { data: geometryMap, isFetching } = useAllToothGeometries(isKidMode);

  // Load gum geometries from database
  const { data: upperGumData } = useGumGeometry('upper');
  const { data: lowerGumData } = useGumGeometry('lower');
  
  // Show loading state while fetching geometries
  if (isFetching) {
    return (
      <group>
        {/* Simple loading indicator - could be enhanced with skeleton teeth */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.5, 0.5, 0.5]} />
          <meshStandardMaterial color="#cccccc" opacity={0.5} transparent />
        </mesh>
      </group>
    );
  }
  
  // Calculate tooth positions along dental arch (these are procedural defaults)
  const getToothPosition = (toothNumber: number): [number, number, number] => {
    // Kid teeth: 1-10 upper, 11-20 lower
    // Adult teeth: 1-16 upper, 17-32 lower
    
    const isUpper = isKidMode 
      ? toothNumber <= 10 
      : toothNumber <= 16;
    
    const yBase = isUpper ? 1.2 : -1.2;
    
    // Position in quadrant
    let positionInArch: number;
    
    if (isKidMode) {
      // Kid mode: 5 teeth per quadrant
      if (toothNumber <= 5) {
        // Upper right quadrant (1-5)
        positionInArch = toothNumber - 1;
      } else if (toothNumber <= 10) {
        // Upper left quadrant (6-10)
        positionInArch = 9 - toothNumber + 5;
      } else if (toothNumber <= 15) {
        // Lower left quadrant (11-15)
        positionInArch = toothNumber - 11 + 5;
      } else {
        // Lower right quadrant (16-20)
        positionInArch = 19 - toothNumber;
      }
    } else {
      // Adult mode: 8 teeth per quadrant
      if (toothNumber <= 8) {
        // Upper right quadrant (1-8)
        positionInArch = toothNumber - 1;
      } else if (toothNumber <= 16) {
        // Upper left quadrant (9-16)
        positionInArch = 15 - toothNumber + 8;
      } else if (toothNumber <= 24) {
        // Lower left quadrant (17-24)
        positionInArch = toothNumber - 17 + 8;
      } else {
        // Lower right quadrant (25-32)
        positionInArch = 31 - toothNumber;
      }
    }
    
    // Create arch curve - smaller for kids
    const archAngle = Math.PI * 0.85; // Slightly less than semicircle
    const archRadius = isKidMode ? 3.2 : 4.5;
    
    // Angle for this tooth
    const angle = (positionInArch / (teethPerJaw - 1)) * archAngle - archAngle / 2;
    
    // Calculate position on arc
    const x = Math.sin(angle) * archRadius;
    const z = -Math.cos(angle) * archRadius + archRadius * 0.3; // Offset forward
    
    // Add slight height variation for realism
    const heightVariation = Math.abs(Math.sin(angle)) * 0.1;
    const y = yBase + heightVariation;
    
    return [x, y, z];
  };

  const getToothRotation = (toothNumber: number): [number, number, number] => {
    let positionInArch: number;
    
    if (isKidMode) {
      if (toothNumber <= 5) {
        positionInArch = toothNumber - 1;
      } else if (toothNumber <= 10) {
        positionInArch = 9 - toothNumber + 5;
      } else if (toothNumber <= 15) {
        positionInArch = toothNumber - 11 + 5;
      } else {
        positionInArch = 19 - toothNumber;
      }
    } else {
      if (toothNumber <= 8) {
        positionInArch = toothNumber - 1;
      } else if (toothNumber <= 16) {
        positionInArch = 15 - toothNumber + 8;
      } else if (toothNumber <= 24) {
        positionInArch = toothNumber - 17 + 8;
      } else {
        positionInArch = 31 - toothNumber;
      }
    }
    
    const archAngle = Math.PI * 0.85;
    const angle = (positionInArch / (teethPerJaw - 1)) * archAngle - archAngle / 2;
    
    // Rotate teeth to face outward from arch
    return [0, -angle, 0];
  };

  // Get the final transform for a tooth, preferring user transforms over database transforms over procedural defaults
  const getFinalToothTransform = (sequentialNumber: number, isoNumber: ToothNumber) => {
    const proceduralPosition = getToothPosition(sequentialNumber);
    const proceduralRotation = getToothRotation(sequentialNumber);
    const proceduralScale: [number, number, number] = [1, 1, 1];

    // Check if we have user transforms (highest priority)
    const userTransform = toothTransforms.get(isoNumber);
    if (userTransform) {
      return userTransform;
    }

    // Check if we have database transforms (use as absolute values, not deltas)
    const geometryData = geometryMap.get(isoNumber);
    if (geometryData && (geometryData.position || geometryData.rotation || geometryData.scale)) {
      const position: [number, number, number] = geometryData.position
        ? [geometryData.position[0], geometryData.position[1], geometryData.position[2]]
        : proceduralPosition;

      const rotation: [number, number, number] = geometryData.rotation
        ? [geometryData.rotation[0], geometryData.rotation[1], geometryData.rotation[2]]
        : proceduralRotation;

      const scale: [number, number, number] = geometryData.scale
        ? (geometryData.scale as [number, number, number])
        : proceduralScale;

      return { position, rotation, scale };
    }

    // Fall back to procedural defaults
    return {
      position: proceduralPosition,
      rotation: proceduralRotation,
      scale: proceduralScale,
    };
  };

  // Get the final transform for a gum
  const getFinalGumTransform = (gumType: GumType) => {
    console.log(`[ProceduralDentalModel.getFinalGumTransform] Called for ${gumType} gum`);

    const isUpper = gumType === 'upper';
    const baseYPosition = isUpper ? 1.5 : -1.5;
    const baseXRotation = isUpper ? Math.PI / 2 : -Math.PI / 2;

    const proceduralPosition: [number, number, number] = [0, baseYPosition, 0];
    const proceduralRotation: [number, number, number] = [baseXRotation, 0, 0];
    const proceduralScale: [number, number, number] = [1, 1, 1];

    // Check if we have user transforms (highest priority)
    const userTransform = gumTransforms.get(gumType);
    console.log(`[ProceduralDentalModel.getFinalGumTransform] ${gumType} gum userTransform from map:`, userTransform);

    if (userTransform) {
      console.log(`[ProceduralDentalModel.getFinalGumTransform] ${gumType} gum: Returning user transform`);
      return userTransform;
    }

    // Check if we have database transforms (use as absolute values, not deltas)
    const gumData = gumType === 'upper' ? upperGumData : lowerGumData;
    if (gumData && (gumData.position || gumData.rotation || gumData.scale)) {
      console.log(`[ProceduralDentalModel.getFinalGumTransform] ${gumType} gum: Using database transforms as absolute values`);
      const dbTransform = {
        position: gumData.position ? [gumData.position[0], gumData.position[1], gumData.position[2]] as [number, number, number] : proceduralPosition,
        rotation: gumData.rotation ? [gumData.rotation[0], gumData.rotation[1], gumData.rotation[2]] as [number, number, number] : proceduralRotation,
        scale: gumData.scale ? gumData.scale as [number, number, number] : proceduralScale,
      };
      console.log(`[ProceduralDentalModel.getFinalGumTransform] ${gumType} gum: Returning database transform:`, dbTransform);
      return dbTransform;
    }

    // Fall back to procedural defaults
    const defaults = {
      position: proceduralPosition,
      rotation: proceduralRotation,
      scale: proceduralScale,
    };
    console.log(`[ProceduralDentalModel.getFinalGumTransform] ${gumType} gum: Returning procedural defaults:`, defaults);
    return defaults;
  };

  const handleUpperGumClick =
    isEditMode && selectedGum !== "upper"
      ? undefined
      : () => onGumClick("upper");

  const handleLowerGumClick =
    isEditMode && selectedGum !== "lower"
      ? undefined
      : () => onGumClick("lower");

  return (
    <group>
      {/* Upper Gum */}
      {(() => {
        const upperTransform = transformMode && selectedGum === "upper"
          ? getFinalGumTransform("upper")
          : gumTransforms.get("upper");
        console.log('[ProceduralDentalModel] Rendering upper gum with overrideTransform:', upperTransform);
        
        return transformMode && selectedGum === "upper" ? (
          <TransformControlsWrapper
            mode={transformMode}
            onTransformChange={onTransformChange}
          >
            <GumMesh
              isUpper={true}
              enableTransform
              overrideTransform={upperTransform}
              onClick={handleUpperGumClick}
              isSelected={selectedGum === "upper"}
              onMeshReady={(mesh) => onGumMeshReady?.("upper", mesh)}
            />
          </TransformControlsWrapper>
        ) : (
          <GumMesh
            isUpper={true}
            overrideTransform={upperTransform}
            onClick={handleUpperGumClick}
            isSelected={selectedGum === "upper"}
            onMeshReady={(mesh) => onGumMeshReady?.("upper", mesh)}
          />
        );
      })()}

      {/* Lower Gum */}
      {(() => {
        const lowerTransform = transformMode && selectedGum === "lower"
          ? getFinalGumTransform("lower")
          : gumTransforms.get("lower");
        console.log('[ProceduralDentalModel] Rendering lower gum with overrideTransform:', lowerTransform);
        
        return transformMode && selectedGum === "lower" ? (
          <TransformControlsWrapper
            mode={transformMode}
            onTransformChange={onTransformChange}
          >
            <GumMesh
              isUpper={false}
              enableTransform
              overrideTransform={lowerTransform}
              onClick={handleLowerGumClick}
              isSelected={selectedGum === "lower"}
              onMeshReady={(mesh) => onGumMeshReady?.("lower", mesh)}
            />
          </TransformControlsWrapper>
        ) : (
          <GumMesh
            isUpper={false}
            overrideTransform={lowerTransform}
            onClick={handleLowerGumClick}
            isSelected={selectedGum === "lower"}
            onMeshReady={(mesh) => onGumMeshReady?.("lower", mesh)}
          />
        );
      })()}
      
      {/* All Teeth */}
      {Array.from({ length: totalTeeth }, (_, i) => i + 1).map((toothNumber) => {
        // Convert sequential tooth number to ISO 3950 format to look up in geometry map
        const isoToothNumber = sequentialToIso3950(toothNumber, isKidMode);
        const geometryData = geometryMap.get(isoToothNumber);
        const isSelected = selectedTooth === toothNumber;

        // Cast geometryData to what ToothMesh expects since the backend response might have nulls 
        // that we know how to handle inside ToothMesh or are just legacy optional fields
        const safeGeometryData = geometryData ? {
          ...geometryData,
          positions: geometryData.positions ?? [],
          indices: geometryData.indices ?? [],
        } : undefined;
        
        // Get the final transform for this tooth
        const finalTransform = getFinalToothTransform(toothNumber, isoToothNumber);
        
        const toothMesh = (
          <ToothMesh
            key={toothNumber}
            geometryData={safeGeometryData}
            toothNumber={toothNumber}
            position={finalTransform.position}
            rotation={finalTransform.rotation}
            scale={finalTransform.scale}
            isSelected={isSelected}
            color={toothColors[toothNumber] || defaultToothColor}
            onClick={isEditMode && !isSelected ? undefined : () => onToothClick(toothNumber)}
            isKidMode={isKidMode}
            onMeshReady={(mesh) => onToothMeshReady?.(isoToothNumber, mesh)}
          />
        );

        // Wrap selected tooth with TransformControls if a transform mode is active
        if (transformMode && isSelected) {
          return (
            <TransformControlsWrapper
              key={toothNumber}
              mode={transformMode}
              onTransformChange={onTransformChange}
            >
              {toothMesh}
            </TransformControlsWrapper>
          );
        }

        return toothMesh;
      })}
    </group>
  );
};