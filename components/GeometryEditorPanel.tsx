import React, { useState, useEffect } from "react";
import { AlertCircle, Save, Loader2, Edit, X } from "lucide-react";
import { Button } from "./Button";
import { Textarea } from "./Textarea";
import { toast } from "sonner";
import styles from "./GeometryEditorPanel.module.css";
import { Badge } from "./Badge";
import { useToothGeometry, useSaveToothGeometry } from "../helpers/toothGeometryHooks";
import { ToothNumber, isValidToothNumber, isPrimaryTooth } from "../helpers/iso3950ToothNumbers";

interface GeometryEditorPanelProps {
  selectedTooth: number;
  currentTransform?: {
    position: [number, number, number] | null;
    rotation: [number, number, number] | null;
    scale: [number, number, number] | null;
  };
  isEditMode: boolean;
  onEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
  onClose?: () => void;
}

export const GeometryEditorPanel = ({
  selectedTooth,
  currentTransform,
  isEditMode,
  onEdit,
  onSave,
  onCancel,
}: GeometryEditorPanelProps) => {
  const [positionsText, setPositionsText] = useState("");
  const [indicesText, setIndicesText] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [showGeometryFields, setShowGeometryFields] = useState(false);

  // Validate tooth number
  if (!isValidToothNumber(selectedTooth)) {
    return (
      <aside className={styles.panel}>
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <h3>Geometry Editor</h3>
          </div>
          <p className={styles.subtitle}>Invalid tooth number: {selectedTooth}</p>
        </div>
        <div className={styles.content}>
          <div className={styles.instructions}>
            <AlertCircle size={16} className={styles.icon} />
            <p>Please select a valid ISO 3950 tooth number.</p>
          </div>
        </div>
      </aside>
    );
  }

  const validToothNumber = selectedTooth as ToothNumber;
  const isPrimary = isPrimaryTooth(validToothNumber);

  // Fetch geometry data
  const { 
    data: geometryData, 
    isFetching, 
    isError 
  } = useToothGeometry(validToothNumber);

  // Save geometry mutation
  const { 
    mutateAsync: saveGeometry, 
    isPending: isSaving 
  } = useSaveToothGeometry();

  // Reset inputs when selection changes
  useEffect(() => {
    setPositionsText("");
    setIndicesText("");
    setShowGeometryFields(false);
  }, [selectedTooth]);

  // Populate inputs when data is fetched
  useEffect(() => {
    if (geometryData) {
      setPositionsText(JSON.stringify(geometryData.positions));
      setIndicesText(JSON.stringify(geometryData.indices));
    } else if (!isFetching && !isError) {
      // If we finished fetching and have no data (and no error), leave empty
      setPositionsText("");
      setIndicesText("");
    }
  }, [geometryData, isFetching, isError]);

  const handleSaveGeometry = async () => {
    setIsParsing(true);
    
    try {
      // Basic validation checks
      if (!positionsText.trim()) throw new Error("Positions data is empty");
      if (!indicesText.trim()) throw new Error("Indices data is empty");

      // Parse Positions
      // Flexible parsing: handles JSON arrays or comma-separated lists
      const positionsStr = positionsText.replace(/[\[\]\s]/g, ",");
      const positionsArray = positionsStr
        .split(",")
        .filter((val) => val !== "")
        .map(Number);

      if (positionsArray.some(isNaN)) {
        throw new Error("Positions data contains invalid numbers");
      }

      if (positionsArray.length % 3 !== 0) {
        throw new Error(
          `Positions array length (${positionsArray.length}) is not a multiple of 3 (x, y, z)`
        );
      }

      // Parse Indices
      const indicesStr = indicesText.replace(/[\[\]\s]/g, ",");
      const indicesArray = indicesStr
        .split(",")
        .filter((val) => val !== "")
        .map(Number);

      if (indicesArray.some(isNaN)) {
        throw new Error("Indices data contains invalid numbers");
      }
      
      if (indicesArray.some((idx) => !Number.isInteger(idx) || idx < 0)) {
         throw new Error("Indices must be non-negative integers");
      }

      // Max index check
      const maxIndex = Math.max(...indicesArray);
      const vertexCount = positionsArray.length / 3;
      if (maxIndex >= vertexCount) {
        throw new Error(
            `Index ${maxIndex} is out of bounds for ${vertexCount} vertices`
        );
      }

      // Update Database with geometry and current transformations
      const savePayload = {
        toothNumber: validToothNumber,
        positions: positionsArray,
        indices: indicesArray,
        position: currentTransform?.position || undefined,
        rotation: currentTransform?.rotation || undefined,
        scale: currentTransform?.scale || undefined,
      };
      console.log('[GeometryEditorPanel] Saving tooth geometry with payload:', savePayload);
      await saveGeometry(savePayload);

      toast.success(`Successfully updated geometry and transforms for Tooth #${validToothNumber}`);
      setShowGeometryFields(false);
      
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("An unknown error occurred during update");
      }
    } finally {
      setIsParsing(false);
    }
  };

  const isLoadingData = isFetching && !geometryData;
  const isProcessing = isSaving || isParsing;

  // Format transform values for display
  const formatVector = (vec: [number, number, number] | null | undefined): string => {
    if (!vec) return "Not set";
    return `[${vec.map(v => v.toFixed(3)).join(", ")}]`;
  };

  return (
    <aside className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <h3>Tooth Editor</h3>
          <Badge variant="outline">Tooth #{validToothNumber}</Badge>
        </div>
        <p className={styles.subtitle}>
          {isPrimary ? "Primary (Deciduous)" : "Permanent"}
        </p>
      </div>

      <div className={styles.content}>
        {isLoadingData ? (
          <div className={styles.loadingState}>
            <Loader2 className={styles.spinner} size={24} />
            <p>Loading geometry data...</p>
          </div>
        ) : (
          <>
            {/* Transformation Values Display */}
            <div className={styles.transformSection}>
              <h4 className={styles.transformTitle}>Current Transformations</h4>
              <div className={styles.transformValues}>
                <div className={styles.transformRow}>
                  <span className={styles.transformLabel}>Position:</span>
                  <code className={styles.transformValue}>
                    {formatVector(currentTransform?.position)}
                  </code>
                </div>
                <div className={styles.transformRow}>
                  <span className={styles.transformLabel}>Rotation:</span>
                  <code className={styles.transformValue}>
                    {formatVector(currentTransform?.rotation)}
                  </code>
                </div>
                <div className={styles.transformRow}>
                  <span className={styles.transformLabel}>Scale:</span>
                  <code className={styles.transformValue}>
                    {formatVector(currentTransform?.scale)}
                  </code>
                </div>
              </div>
              {isEditMode && (
                <p className={styles.transformHint}>
                  Use the transform tools in the 3D view to adjust these values
                </p>
              )}
            </div>

            {!isEditMode && !showGeometryFields && (
              <div className={styles.instructions}>
                <AlertCircle size={16} className={styles.icon} />
                <p>
                  Click Edit to enable transform tools and adjust this tooth's position, rotation, and scale.
                </p>
              </div>
            )}

            {showGeometryFields && (
              <>
                <div className={styles.instructions}>
                  <AlertCircle size={16} className={styles.icon} />
                  <p>
                    Paste the vertex positions (x,y,z coordinates) and triangle indices
                    below, then click Update Geometry to save the mesh data.
                  </p>
                </div>

                <div className={styles.field}>
                  <label htmlFor="positions" className={styles.label}>
                    Positions Data (Float32Array)
                  </label>
                  <Textarea
                    id="positions"
                    value={positionsText}
                    onChange={(e) => setPositionsText(e.target.value)}
                    placeholder="Paste positions array here (e.g., -3.249, -0.129, 0.129, ...)"
                    className={styles.textarea}
                    disableResize
                    disabled={isProcessing}
                  />
                  <div className={styles.helperText}>
                    Expected format: JSON array or comma separated numbers (x, y, z)
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="indices" className={styles.label}>
                    Indices Data (Uint16Array)
                  </label>
                  <Textarea
                    id="indices"
                    value={indicesText}
                    onChange={(e) => setIndicesText(e.target.value)}
                    placeholder="Paste indices array here (e.g., 0, 1, 2, 3, 4, 5, ...)"
                    className={styles.textarea}
                    disableResize
                    disabled={isProcessing}
                  />
                  <div className={styles.helperText}>
                    Expected format: JSON array or comma separated integers
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>

      <div className={styles.footer}>
        {!isEditMode && !showGeometryFields && (
          <div className={styles.buttonGroup}>
            <Button 
              className={styles.editButton} 
              onClick={onEdit}
              disabled={isLoadingData}
            >
              <Edit size={16} />
              Edit Transforms
            </Button>
            <Button 
              variant="outline"
              className={styles.geometryButton} 
              onClick={() => setShowGeometryFields(true)}
              disabled={isLoadingData}
            >
              Edit Geometry Data
            </Button>
          </div>
        )}

        {isEditMode && !showGeometryFields && (
          <div className={styles.buttonGroup}>
            <Button 
              className={styles.saveButton} 
              onClick={onSave}
              disabled={isLoadingData}
            >
              <Save size={16} />
              Save
            </Button>
            <Button 
              variant="outline"
              className={styles.cancelButton} 
              onClick={onCancel}
              disabled={isLoadingData}
            >
              <X size={16} />
              Cancel
            </Button>
          </div>
        )}

        {showGeometryFields && (
          <div className={styles.buttonGroup}>
            <Button 
              className={styles.updateButton} 
              onClick={handleSaveGeometry}
              disabled={isLoadingData || isProcessing || !positionsText || !indicesText}
            >
              {isProcessing ? (
                <>
                  <Loader2 className={styles.spinner} size={16} />
                  Processing...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Update Geometry
                </>
              )}
            </Button>
            <Button 
              variant="outline"
              onClick={() => setShowGeometryFields(false)}
              disabled={isProcessing}
            >
              Cancel
            </Button>
          </div>
        )}
      </div>
    </aside>
  );
};