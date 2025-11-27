import { useRef, useEffect } from "react";
import { TransformControls } from "@react-three/drei";
import * as THREE from "three";

interface TransformControlsWrapperProps {
  mode: 'translate' | 'rotate' | 'scale';
  onTransformChange?: (transform: {
    position: [number, number, number];
    rotation: [number, number, number];
    scale: [number, number, number];
  }) => void;
  children: React.ReactElement;
  className?: string;
}

export const TransformControlsWrapper = ({
  mode,
  onTransformChange,
  children,
}: TransformControlsWrapperProps) => {
  const controlsRef = useRef<any>(null);

  // Disable orbit controls when dragging and fire callback when drag ends
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const handleDragStart = () => {
      if (controls.camera?.controls) {
        controls.camera.controls.enabled = false;
      }
    };

    const handleDragEnd = () => {
      if (controls.camera?.controls) {
        controls.camera.controls.enabled = true;
      }

      // Fire callback with current transformation values
      if (onTransformChange && controls.object) {
        const object = controls.object;

        // Get world position to ensure we're reporting absolute coordinates
        const worldPosition = new THREE.Vector3();
        object.getWorldPosition(worldPosition);

        // For rotation and scale, use local values since they're typically relative
        // But if the object has no parent transforms, local === world
        const transformData = {
          position: [worldPosition.x, worldPosition.y, worldPosition.z] as [number, number, number],
          rotation: [object.rotation.x, object.rotation.y, object.rotation.z] as [number, number, number],
          scale: [object.scale.x, object.scale.y, object.scale.z] as [number, number, number],
        };
        console.log('[TransformControlsWrapper] Transformation changed (world position):', transformData);
        onTransformChange(transformData);
      }
    };

    controls.addEventListener('dragging-changed', (event: any) => {
      if (event.value) {
        handleDragStart();
      } else {
        handleDragEnd();
      }
    });
  }, [onTransformChange]);

  return (
    <TransformControls
      ref={controlsRef}
      mode={mode}
    >
      {children as any}
    </TransformControls>
  );
};