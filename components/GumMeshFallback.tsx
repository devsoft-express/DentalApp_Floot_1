import { useMemo } from "react";
import * as THREE from "three";

export const useProceduralGumGeometry = () => {
  return useMemo(() => {
    // Create a curved gum shape using a custom geometry
    const shape = new THREE.Shape();
    
    // Create a U-shaped curve for the dental arch
    const archWidth = 6;
    const archDepth = 5;
    const gumThickness = 1.2;
    
    // Start from back right
    shape.moveTo(archWidth / 2, -archDepth / 2);
    
    // Right side curve
    shape.quadraticCurveTo(
      archWidth / 2,
      0,
      archWidth / 2 - 0.5,
      archDepth / 2
    );
    
    // Front curve
    shape.quadraticCurveTo(
      0,
      archDepth / 2 + 0.5,
      -(archWidth / 2 - 0.5),
      archDepth / 2
    );
    
    // Left side curve
    shape.quadraticCurveTo(
      -archWidth / 2,
      0,
      -archWidth / 2,
      -archDepth / 2
    );
    
    // Inner curve (creating the U shape)
    shape.lineTo(-archWidth / 2 + gumThickness, -archDepth / 2 + 0.5);
    shape.quadraticCurveTo(
      -archWidth / 2 + gumThickness,
      0,
      -(archWidth / 2 - gumThickness - 0.5),
      archDepth / 2 - 0.3
    );
    shape.quadraticCurveTo(
      0,
      archDepth / 2 - 0.5,
      archWidth / 2 - gumThickness - 0.5,
      archDepth / 2 - 0.3
    );
    shape.quadraticCurveTo(
      archWidth / 2 - gumThickness,
      0,
      archWidth / 2 - gumThickness,
      -archDepth / 2 + 0.5
    );
    shape.lineTo(archWidth / 2, -archDepth / 2);

    const extrudeSettings = {
      steps: 1,
      depth: 0.6,
      bevelEnabled: true,
      bevelThickness: 0.2,
      bevelSize: 0.2,
      bevelSegments: 3,
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }, []);
};