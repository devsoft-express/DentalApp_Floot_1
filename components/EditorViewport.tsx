import React from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, GizmoHelper, GizmoViewport } from "@react-three/drei";
import { Info } from "lucide-react";
import { Button } from "./Button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./Tooltip";
import { ProceduralDentalModel } from "./ProceduralDentalModel";
import { GumType } from "./GumGeometryEditorPanel";
import { ToothNumber, isValidToothNumber } from "../helpers/iso3950ToothNumbers";
import { iso3950ToSequential, sequentialToIso3950 } from "../helpers/iso3950Mapper";
import styles from "./EditorViewport.module.css";

interface EditorViewportProps {
  isKidMode: boolean;
  isEditMode: boolean;
  transformMode: 'translate' | 'rotate' | 'scale' | null;
  selectedTooth: ToothNumber | null;
  selectedGum: GumType | null;
  toothColors: Record<number, string>;
  defaultToothColor: string;
  onToothClick: (isoNumber: ToothNumber) => void;
  onGumClick: (gumType: GumType) => void;
  onTransformChange: (transform: {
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
}

export const EditorViewport = ({
  isKidMode,
  isEditMode,
  transformMode,
  selectedTooth,
  selectedGum,
  toothColors,
  defaultToothColor,
  onToothClick,
  onGumClick,
  onTransformChange,
  toothTransforms,
  gumTransforms,
}: EditorViewportProps) => {

  // Convert colors to sequential numbering for ProceduralDentalModel
  const sequentialToothColors: Record<number, string> = {};
  Object.entries(toothColors).forEach(([isoStr, color]) => {
    const isoNum = parseInt(isoStr);
    if (isValidToothNumber(isoNum)) {
      const sequential = iso3950ToSequential(isoNum as ToothNumber);
      sequentialToothColors[sequential] = color;
    }
  });

  // Convert selected tooth to sequential for ProceduralDentalModel
  const sequentialSelectedTooth = selectedTooth 
    ? iso3950ToSequential(selectedTooth)
    : null;

  // Handle click from 3D model (sequential number) -> convert to ISO for parent
  const handle3DToothClick = (sequentialNumber: number) => {
    const isoNumber = sequentialToIso3950(sequentialNumber, isKidMode);
    onToothClick(isoNumber);
  };

  return (
    <div className={styles.viewport}>
      <div className={styles.canvasWrapper}>
        <Canvas shadows camera={{ position: [0, 2, 12], fov: 50 }}>
          {/* Lighting Setup - replacing Stage to fix coordinate space issues */}
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 10]} intensity={1} castShadow />
          <directionalLight position={[-10, 10, -10]} intensity={0.5} />
          <Environment preset="city" />

          <ProceduralDentalModel
            selectedTooth={sequentialSelectedTooth}
            selectedToothIso={selectedTooth}
            selectedGum={selectedGum}
            onGumClick={onGumClick}
            toothColors={sequentialToothColors}
            onToothClick={handle3DToothClick}
            defaultToothColor={defaultToothColor}
            isKidMode={isKidMode}
            isEditMode={isEditMode}
            transformMode={transformMode}
            onTransformChange={onTransformChange}
            toothTransforms={toothTransforms}
            gumTransforms={gumTransforms}
          />
          
          <OrbitControls
            makeDefault
            minPolarAngle={0}
            maxPolarAngle={Math.PI / 1.8}
            enableDamping
            dampingFactor={0.05}
          />
          <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
            <GizmoViewport
              axisColors={["#9d4b4b", "#2f7f4f", "#3b5b9d"]}
              labelColor="white"
            />
          </GizmoHelper>
        </Canvas>

        {/* Viewport Overlay Controls */}
        <div className={styles.viewportOverlay}>
          <div className={styles.overlayInfo}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon-sm">
                  <Info size={18} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Left Click: Rotate</p>
                <p>Right Click: Pan</p>
                <p>Scroll: Zoom</p>
                <p>Click Teeth/Gums: Select</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
    </div>
  );
};