import React from "react";
import {
  Layers,
  Palette,
  Mouse,
  Move,
  RotateCw,
  Expand,
} from "lucide-react";
import { Separator } from "./Separator";
import { Input } from "./Input";
import { GumType } from "./GumGeometryEditorPanel";
import { ToothNumber } from "../helpers/iso3950ToothNumbers";
import { getIso3950ToothNumbers } from "../helpers/iso3950Mapper";
import { isPrimaryTooth } from "../helpers/iso3950ToothNumbers";
import styles from "./EditorSidebar.module.css";

interface EditorSidebarProps {
  isKidMode: boolean;
  isEditMode: boolean;
  transformMode: 'translate' | 'rotate' | 'scale' | null;
  setTransformMode: (mode: 'translate' | 'rotate' | 'scale' | null) => void;
  selectedTooth: ToothNumber | null;
  selectedGum: GumType | null;
  onToothClick: (isoNumber: ToothNumber) => void;
  onGumClick: (gumType: GumType) => void;
  toothColors: Record<number, string>;
  defaultToothColor: string;
  onColorChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const EditorSidebar = ({
  isKidMode,
  isEditMode,
  transformMode,
  setTransformMode,
  selectedTooth,
  selectedGum,
  onToothClick,
  onGumClick,
  toothColors,
  defaultToothColor,
  onColorChange,
}: EditorSidebarProps) => {
  const currentColor = selectedTooth
    ? toothColors[selectedTooth] || defaultToothColor
    : defaultToothColor;

  // Generate tooth buttons using ISO 3950 numbering
  const renderToothButtons = () => {
    const teeth = getIso3950ToothNumbers(isKidMode);
    
    // Group by quadrant
    const quadrants = isKidMode
      ? [
          { name: "Upper Right", start: 51, end: 55 },
          { name: "Upper Left", start: 61, end: 65 },
          { name: "Lower Left", start: 71, end: 75 },
          { name: "Lower Right", start: 81, end: 85 },
        ]
      : [
          { name: "Upper Right", start: 11, end: 18 },
          { name: "Upper Left", start: 21, end: 28 },
          { name: "Lower Left", start: 31, end: 38 },
          { name: "Lower Right", start: 41, end: 48 },
        ];

    return (
      <div className={styles.toothGrid}>
        {quadrants.map((quad) => {
          const quadrantTeeth = teeth.filter(
            (t) => t >= quad.start && t <= quad.end
          );
          
          return (
            <div key={quad.name} className={styles.quadrant}>
              <span className={styles.quadrantLabel}>{quad.name}</span>
              <div
                className={styles.toothRow}
                style={{
                  gridTemplateColumns: `repeat(${quadrantTeeth.length}, 1fr)`,
                }}
              >
                {quadrantTeeth.map((toothNumber) => (
                  <button
                    key={toothNumber}
                    className={`${styles.toothBtn} ${
                      selectedTooth === toothNumber ? styles.selected : ""
                    }`}
                    onClick={() => onToothClick(toothNumber)}
                    title={`Tooth #${toothNumber} (ISO 3950)`}
                  >
                    {toothNumber}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarSection}>
        <div className={styles.sectionHeader}>
          <Mouse size={18} />
          <h3>Transform Tools</h3>
        </div>
        <p className={styles.instruction}>
          Select a transform mode to move, rotate, or scale objects.
        </p>
        <div className={styles.transformGrid}>
          <button
            className={`${styles.transformBtn} ${
              transformMode === null ? styles.selected : ""
            }`}
            onClick={() => isEditMode && setTransformMode(null)}
            disabled={!isEditMode}
            title="Select Mode"
          >
            <Mouse size={18} />
            <span>Select</span>
          </button>
          <button
            className={`${styles.transformBtn} ${
              transformMode === 'translate' ? styles.selected : ""
            }`}
            onClick={() => isEditMode && setTransformMode('translate')}
            disabled={!isEditMode}
            title="Move Mode"
          >
            <Move size={18} />
            <span>Move</span>
          </button>
          <button
            className={`${styles.transformBtn} ${
              transformMode === 'rotate' ? styles.selected : ""
            }`}
            onClick={() => isEditMode && setTransformMode('rotate')}
            disabled={!isEditMode}
            title="Rotate Mode"
          >
            <RotateCw size={18} />
            <span>Rotate</span>
          </button>
          <button
            className={`${styles.transformBtn} ${
              transformMode === 'scale' ? styles.selected : ""
            }`}
            onClick={() => isEditMode && setTransformMode('scale')}
            disabled={!isEditMode}
            title="Scale Mode"
          >
            <Expand size={18} />
            <span>Scale</span>
          </button>
        </div>
        {!isEditMode && (
          <p className={styles.hint}>
            Select an element and click Edit to enable transform tools
          </p>
        )}
      </div>

      <Separator />

      <div className={styles.sidebarSection}>
        <div className={styles.sectionHeader}>
          <Layers size={18} />
          <h3>Tooth Selection</h3>
        </div>
        <p className={styles.instruction}>
          Select a tooth number (ISO 3950) to inspect or modify. You can also click
          teeth directly in the 3D view.
        </p>
        {renderToothButtons()}
      </div>

      <Separator />

      <div className={styles.sidebarSection}>
        <div className={styles.sectionHeader}>
          <Layers size={18} />
          <h3>Gum Selection</h3>
        </div>
        <p className={styles.instruction}>
          Select a gum mesh to inspect or modify geometry.
        </p>
        <div className={styles.gumGrid}>
          <button
            className={`${styles.gumBtn} ${
              selectedGum === "upper" ? styles.selected : ""
            }`}
            onClick={() => onGumClick("upper")}
          >
            Upper Gum
          </button>
          <button
            className={`${styles.gumBtn} ${
              selectedGum === "lower" ? styles.selected : ""
            }`}
            onClick={() => onGumClick("lower")}
          >
            Lower Gum
          </button>
        </div>
      </div>

      <Separator />

      <div className={styles.sidebarSection}>
        <div className={styles.sectionHeader}>
          <Palette size={18} />
          <h3>Appearance</h3>
        </div>

        <div className={styles.controlGroup}>
          <label className={styles.label}>
            {selectedTooth
              ? `Tooth #${selectedTooth} Color`
              : "Default Tooth Color"}
          </label>
          <div className={styles.colorPickerWrapper}>
            <Input
              type="color"
              value={currentColor}
              onChange={onColorChange}
              className={styles.colorInput}
            />
            <span className={styles.colorValue}>{currentColor}</span>
          </div>
          {selectedTooth ? (
            <p className={styles.hint}>
              Editing color for tooth #{selectedTooth} ({isPrimaryTooth(selectedTooth) ? 'primary' : 'permanent'})
            </p>
          ) : (
            <p className={styles.hint}>
              Set the default color for all teeth
            </p>
          )}
        </div>
      </div>
    </aside>
  );
};