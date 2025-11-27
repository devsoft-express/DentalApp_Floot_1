import { useState, useEffect, useRef, useCallback } from "react";
import * as THREE from "three";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { ArrowLeft, RotateCcw, Download } from "lucide-react";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import { GeometryEditorPanel } from "../components/GeometryEditorPanel";
import { GumGeometryEditorPanel, GumType } from "../components/GumGeometryEditorPanel";
import { EditorSidebar } from "../components/EditorSidebar";
import { EditorViewport } from "../components/EditorViewport";
import { toast } from "sonner";
import styles from "./editor.module.css";
import { ToothNumber, isPrimaryTooth } from "../helpers/iso3950ToothNumbers";
import { useQuery } from "@tanstack/react-query";
import {
  calculateToothEffectiveTransform,
  calculateGumEffectiveTransform,
} from "../helpers/calculateEffectiveTransform";
import { toothGeometryKeys, useSaveToothGeometry } from "../helpers/toothGeometryHooks";
import { getToothGeometry } from "../endpoints/tooth-geometry_GET.schema";
import { gumGeometryKeys, useSaveGumGeometry } from "../helpers/useGumGeometry";
import { getGumGeometry } from "../endpoints/gum-geometry_GET.schema";


export default function EditorPage() {
  const [isKidMode, setIsKidMode] = useState(false);
  const [selectedTooth, setSelectedTooth] = useState<ToothNumber | null>(null);
  const [selectedGum, setSelectedGum] = useState<GumType | null>(null);
  const [transformMode, setTransformMode] = useState<'translate' | 'rotate' | 'scale' | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [previousTransform, setPreviousTransform] = useState<{
    position: [number, number, number] | null;
    rotation: [number, number, number] | null;
    scale: [number, number, number] | null;
  } | null>(null);
  const [toothColors, setToothColors] = useState<Record<number, string>>({});
  const [defaultToothColor, setDefaultToothColor] = useState("#ffffff");
  const [currentTransform, setCurrentTransform] = useState<{
    position: [number, number, number] | null;
    rotation: [number, number, number] | null;
    scale: [number, number, number] | null;
  }>({
    position: null,
    rotation: null,
    scale: null,
  });

  // Persistent transform maps for teeth and gums (using ISO 3950 tooth numbers)
  const [toothTransforms, setToothTransforms] = useState<Map<ToothNumber, {
    position: [number, number, number];
    rotation: [number, number, number];
    scale: [number, number, number];
  }>>(new Map());

  const [gumTransforms, setGumTransforms] = useState<Map<GumType, {
    position: [number, number, number];
    rotation: [number, number, number];
    scale: [number, number, number];
  }>>(new Map());



  const { mutateAsync: saveTooth } = useSaveToothGeometry();
  const { mutateAsync: saveGum } = useSaveGumGeometry();

  // Fetch geometry data when selection changes
  const { data: toothData } = useQuery({
    queryKey: toothGeometryKeys.detail(selectedTooth ?? 0),
    queryFn: () => getToothGeometry({ toothNumber: selectedTooth ?? 0 }),
    enabled: !!selectedTooth,
    retry: false,
  });

  const { data: gumData } = useQuery({
    queryKey: gumGeometryKeys.detail((selectedGum as any) ?? ""),
    queryFn: () => getGumGeometry({ gumType: (selectedGum as any) ?? "upper" }),
    enabled: !!selectedGum,
    retry: false,
  });

  // Hydrate transform maps when DB data is fetched
  useEffect(() => {
    console.log('[Hydrate Effect] Triggered with:', {
      isEditMode,
      selectedTooth,
      selectedGum,
      hasToothData: !!toothData,
      hasGumData: !!gumData,
    });
    // Don't hydrate while in edit mode to avoid overwriting user's current edits
    if (isEditMode) return;

    if (selectedTooth && toothData) {
      // Check if DB has saved transforms (all three must be present)
      const hasSavedTransforms = 
        toothData.position !== null && 
        toothData.rotation !== null && 
        toothData.scale !== null;

      if (hasSavedTransforms) {
        // Only hydrate if not already in the map
        if (!toothTransforms.has(selectedTooth)) {
          console.log(`[Hydrate] Loading saved transforms for Tooth #${selectedTooth} from database`);
          const effective = calculateToothEffectiveTransform(selectedTooth, toothData);
          
          setToothTransforms((prev) => {
            const next = new Map(prev);
            next.set(selectedTooth, effective);
            return next;
          });
        }
      }
    } else if (selectedGum && gumData) {
      console.log(`[Hydrate Effect] Processing ${selectedGum} gum data:`, {
        position: gumData.position,
        rotation: gumData.rotation,
        scale: gumData.scale,
      });

      // Check if DB has saved transforms
      const hasSavedTransforms = 
        gumData.position !== null && 
        gumData.rotation !== null && 
        gumData.scale !== null;

      console.log(`[Hydrate Effect] ${selectedGum} gum hasSavedTransforms:`, hasSavedTransforms);

      if (hasSavedTransforms) {
        // Only hydrate if not already in the map
        if (!gumTransforms.has(selectedGum)) {
          console.log(`[Hydrate] Loading saved transforms for ${selectedGum} gum from database`);
          const effective = calculateGumEffectiveTransform(selectedGum, gumData);
          
          console.log(`[Hydrate] Calculated effective transform for ${selectedGum} gum:`, effective);
          
          setGumTransforms((prev) => {
            const next = new Map(prev);
            next.set(selectedGum, effective);
            return next;
          });
        } else {
          console.log(`[Hydrate] ${selectedGum} gum already in transform map, skipping hydration`);
        }
      }
    }
  }, [selectedTooth, selectedGum, toothData, gumData, isEditMode, toothTransforms, gumTransforms]);

  // Populate currentTransform from maps or DB+Defaults when selection changes
  useEffect(() => {
    // If we are currently editing, do not overwrite the transform with external data
    if (isEditMode) return;

    if (selectedTooth) {
      const transform = toothTransforms.get(selectedTooth);
      if (transform) {
        setCurrentTransform(transform);
      } else {
        // Calculate effective transform (DB + Procedural Defaults)
        // If toothData is undefined (loading), we pass null to get defaults
        const effective = calculateToothEffectiveTransform(
          selectedTooth,
          toothData ?? null
        );
        setCurrentTransform(effective);
      }
    } else if (selectedGum) {
      const transform = gumTransforms.get(selectedGum);
      if (transform) {
        setCurrentTransform(transform);
      } else {
        const effective = calculateGumEffectiveTransform(
          selectedGum,
          gumData ?? null
        );
        setCurrentTransform(effective);
      }
    } else {
      setCurrentTransform({ position: null, rotation: null, scale: null });
    }
  }, [
    selectedTooth,
    selectedGum,
    toothTransforms,
    gumTransforms,
    toothData,
    gumData,
    isEditMode,
  ]);

  // Reset selected tooth if it's not valid for current mode when switching modes
  useEffect(() => {
    if (selectedTooth) {
      const selectedIsPrimary = isPrimaryTooth(selectedTooth);
      if (selectedIsPrimary !== isKidMode) {
        setSelectedTooth(null);
        toast.info(`Tooth #${selectedTooth} not available in ${isKidMode ? 'kid' : 'adult'} mode`);
      }
    }
  }, [isKidMode, selectedTooth]);

  const handleToggleMode = () => {
    if (isEditMode) {
      toast.warning("Please save or cancel your changes before switching modes");
      return;
    }
    setIsKidMode((prev) => !prev);
    setSelectedGum(null);
    setCurrentTransform({ position: null, rotation: null, scale: null });
    toast.success(`Switched to ${!isKidMode ? 'kid' : 'adult'} mode`);
  };

  const handleReset = () => {
    if (isEditMode) {
      toast.warning("Please save or cancel your changes before resetting");
      return;
    }
    setSelectedTooth(null);
    setSelectedGum(null);
    setToothColors({});
    setDefaultToothColor("#ffffff");
    setTransformMode(null);
    setIsEditMode(false);
    setCurrentTransform({ position: null, rotation: null, scale: null });
    setToothTransforms(new Map());
    setGumTransforms(new Map());
    toast.success("Editor reset");
  };

  const handleToothSelection = (isoNumber: ToothNumber) => {
    if (isEditMode) {
      toast.warning("Please save or cancel your changes before selecting another element");
      return;
    }
    if (isoNumber !== selectedTooth) {
      setSelectedGum(null); // Clear gum selection if selecting a tooth
    }
    setSelectedTooth(isoNumber === selectedTooth ? null : isoNumber);
  };

  const handleGumSelection = (gum: GumType) => {
    if (isEditMode) {
      toast.warning("Please save or cancel your changes before selecting another element");
      return;
    }
    if (gum !== selectedGum) {
      setSelectedTooth(null); // Clear tooth selection if selecting a gum
    }
    setSelectedGum(gum === selectedGum ? null : gum);
  };

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newColor = e.target.value;
    if (selectedTooth) {
      setToothColors((prev) => ({ ...prev, [selectedTooth]: newColor }));
      toast.success(`Color applied to Tooth #${selectedTooth}`);
    } else {
      setDefaultToothColor(newColor);
      toast.success("Default tooth color updated");
    }
  };

  const handleTransformChange = (transform: {
    position: [number, number, number];
    rotation: [number, number, number];
    scale: [number, number, number];
  }) => {
    setCurrentTransform(transform);
  };

  const handleEdit = () => {
    // Store the current transform for potential cancel
    setPreviousTransform({ ...currentTransform });
    setIsEditMode(true);
    setTransformMode('translate');
    toast.info("Edit mode enabled. Use transform tools to adjust position, rotation, or scale.");
  };

  const handleSave = () => {
    if (!currentTransform.position || !currentTransform.rotation || !currentTransform.scale) {
      toast.error("Transform data is incomplete. Please adjust the element first.");
      return;
    }

    // Persist the transform in the appropriate map
    if (selectedTooth !== null) {
      if (!toothData) {
        toast.error("Geometry data not loaded yet. Please wait.");
        return;
      }

      const savePromise = (async () => {
        console.log(`[handleSave] Starting save for Tooth #${selectedTooth}`);

        console.log(`[handleSave] Tooth #${selectedTooth} current transform:`, {
          position: currentTransform.position,
          rotation: currentTransform.rotation,
          scale: currentTransform.scale,
        });

        const payload = {
          toothNumber: selectedTooth,
          positions: toothData.positions ?? undefined,
          indices: toothData.indices ?? undefined,
          position: currentTransform.position!,
          rotation: currentTransform.rotation!,
          scale: currentTransform.scale!,
        };

        await saveTooth(payload);

        // Immediately persist the saved transform in local state so the user sees
        // the correct position even before the refetch completes
        setToothTransforms((prev) => {
          const next = new Map(prev);
          next.set(selectedTooth, currentTransform as any);
          return next;
        });

        setIsEditMode(false);
        setTransformMode(null);
        setPreviousTransform(null);
      })();

      toast.promise(savePromise, {
        loading: `Saving Tooth #${selectedTooth}...`,
        success: `Transforms saved for Tooth #${selectedTooth}`,
        error: "Failed to save tooth data",
      });
    } else if (selectedGum) {
      if (!gumData) {
        toast.error("Geometry data not loaded yet. Please wait.");
        return;
      }

      const savePromise = (async () => {
        console.log(`[handleSave] Starting save for ${selectedGum} gum`);

        console.log(`[handleSave] ${selectedGum} gum current transform:`, {
          position: currentTransform.position,
          rotation: currentTransform.rotation,
          scale: currentTransform.scale,
        });

        const payload = {
          gumType: selectedGum,
          positions: gumData.positions ?? undefined,
          indices: gumData.indices ?? undefined,
          position: currentTransform.position!,
          rotation: currentTransform.rotation!,
          scale: currentTransform.scale!,
        };

        await saveGum(payload);

        // Immediately persist the saved transform in local state so the user sees
        // the correct position even before the refetch completes
        setGumTransforms((prev) => {
          const next = new Map(prev);
          next.set(selectedGum, currentTransform as any);
          return next;
        });

        setIsEditMode(false);
        setTransformMode(null);
        setPreviousTransform(null);
      })();

      toast.promise(savePromise, {
        loading: `Saving ${selectedGum} gum...`,
        success: `Transforms saved for ${selectedGum} gum`,
        error: "Failed to save gum data",
      });
    }
  };

  const handleCancel = () => {
    // Restore previous transform
    if (previousTransform) {
      setCurrentTransform(previousTransform);
    }
    setIsEditMode(false);
    setTransformMode(null);
    setPreviousTransform(null);
    toast.info("Changes cancelled");
  };

  const handleExport = () => {
    toast.info("Export functionality coming soon");
  };

  return (
    <div className={styles.container}>
      <Helmet>
        <title>Editor - 3D Dental Model Editor</title>
      </Helmet>

      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <Button variant="ghost" size="icon-sm" asChild>
            <Link to="/">
              <ArrowLeft size={20} />
            </Link>
          </Button>
          <h1 className={styles.title}>3D Dental Editor</h1>
          <Badge variant="secondary">
            {isKidMode ? "Primary (20 teeth)" : "Permanent (32 teeth)"}
          </Badge>
        </div>
        <div className={styles.headerRight}>
          <Button variant="outline" size="sm" onClick={handleToggleMode}>
            {isKidMode ? "Primary Mode" : "Permanent Mode"}
          </Button>
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw size={16} /> Reset
          </Button>
          <Button size="sm" onClick={handleExport}>
            <Download size={16} /> Export
          </Button>
        </div>
      </header>

      <main className={styles.main}>
        {/* Left Sidebar - Tools */}
        <EditorSidebar
          isKidMode={isKidMode}
          isEditMode={isEditMode}
          transformMode={transformMode}
          setTransformMode={setTransformMode}
          selectedTooth={selectedTooth}
          selectedGum={selectedGum}
          onToothClick={handleToothSelection}
          onGumClick={handleGumSelection}
          toothColors={toothColors}
          defaultToothColor={defaultToothColor}
          onColorChange={handleColorChange}
        />

        {/* Main Viewport */}
        <EditorViewport
          isKidMode={isKidMode}
          isEditMode={isEditMode}
          transformMode={transformMode}
          selectedTooth={selectedTooth}
          selectedGum={selectedGum}
          toothColors={toothColors}
          defaultToothColor={defaultToothColor}
          onToothClick={handleToothSelection}
          onGumClick={handleGumSelection}
          onTransformChange={handleTransformChange}
          toothTransforms={toothTransforms}
          gumTransforms={gumTransforms}
        />

        {/* Right Sidebar - Geometry Editor */}
        {selectedTooth && (
          <GeometryEditorPanel
            selectedTooth={selectedTooth}
            currentTransform={currentTransform}
            isEditMode={isEditMode}
            onEdit={handleEdit}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        )}
        {selectedGum && (
          <GumGeometryEditorPanel
            gumType={selectedGum}
            currentTransform={currentTransform}
            isEditMode={isEditMode}
            onEdit={handleEdit}
            onSave={handleSave}
            onCancel={handleCancel}
            onClose={() => !isEditMode && setSelectedGum(null)}
          />
        )}
      </main>
    </div>
  );
}