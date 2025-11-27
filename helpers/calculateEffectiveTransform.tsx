import { ToothNumber, isPrimaryTooth } from "./iso3950ToothNumbers";
import { iso3950ToSequential } from "./iso3950Mapper";

export type TransformData = {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
};

export type DbTransformData = {
  position?: number[] | null;
  rotation?: number[] | null;
  scale?: number[] | null;
};

/**
 * Calculates the procedural default position for a tooth based on its sequential number.
 * This logic mirrors the positioning logic in ProceduralDentalModel.
 */
function getProceduralToothPosition(
  sequentialNumber: number,
  isKidMode: boolean
): [number, number, number] {
  const teethPerJaw = isKidMode ? 10 : 16;

  const isUpper = isKidMode
    ? sequentialNumber <= 10
    : sequentialNumber <= 16;

  const yBase = isUpper ? 1.2 : -1.2;

  // Position in quadrant
  let positionInArch: number;

  if (isKidMode) {
    // Kid mode: 5 teeth per quadrant
    if (sequentialNumber <= 5) {
      // Upper right quadrant (1-5)
      positionInArch = sequentialNumber - 1;
    } else if (sequentialNumber <= 10) {
      // Upper left quadrant (6-10)
      positionInArch = 9 - sequentialNumber + 5;
    } else if (sequentialNumber <= 15) {
      // Lower left quadrant (11-15)
      positionInArch = sequentialNumber - 11 + 5;
    } else {
      // Lower right quadrant (16-20)
      positionInArch = 19 - sequentialNumber;
    }
  } else {
    // Adult mode: 8 teeth per quadrant
    if (sequentialNumber <= 8) {
      // Upper right quadrant (1-8)
      positionInArch = sequentialNumber - 1;
    } else if (sequentialNumber <= 16) {
      // Upper left quadrant (9-16)
      positionInArch = 15 - sequentialNumber + 8;
    } else if (sequentialNumber <= 24) {
      // Lower left quadrant (17-24)
      positionInArch = sequentialNumber - 17 + 8;
    } else {
      // Lower right quadrant (25-32)
      positionInArch = 31 - sequentialNumber;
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
}

/**
 * Calculates the procedural default rotation for a tooth based on its sequential number.
 * This logic mirrors the rotation logic in ProceduralDentalModel.
 */
function getProceduralToothRotation(
  sequentialNumber: number,
  isKidMode: boolean
): [number, number, number] {
  const teethPerJaw = isKidMode ? 10 : 16;
  let positionInArch: number;

  if (isKidMode) {
    if (sequentialNumber <= 5) {
      positionInArch = sequentialNumber - 1;
    } else if (sequentialNumber <= 10) {
      positionInArch = 9 - sequentialNumber + 5;
    } else if (sequentialNumber <= 15) {
      positionInArch = sequentialNumber - 11 + 5;
    } else {
      positionInArch = 19 - sequentialNumber;
    }
  } else {
    if (sequentialNumber <= 8) {
      positionInArch = sequentialNumber - 1;
    } else if (sequentialNumber <= 16) {
      positionInArch = 15 - sequentialNumber + 8;
    } else if (sequentialNumber <= 24) {
      positionInArch = sequentialNumber - 17 + 8;
    } else {
      positionInArch = 31 - sequentialNumber;
    }
  }

  const archAngle = Math.PI * 0.85;
  const angle = (positionInArch / (teethPerJaw - 1)) * archAngle - archAngle / 2;

  // Rotate teeth to face outward from arch
  return [0, -angle, 0];
}

/**
 * Calculates the effective transform for a tooth by combining procedural defaults with database deltas.
 *
 * @param toothNumber - The ISO 3950 tooth number
 * @param dbData - The transform data from the database (deltas)
 * @returns The final effective transform { position, rotation, scale }
 */
export function calculateToothEffectiveTransform(
  toothNumber: ToothNumber,
  dbData: DbTransformData | null
): TransformData {
  const isKidMode = isPrimaryTooth(toothNumber);
  const sequentialNumber = iso3950ToSequential(toothNumber);

  const proceduralPosition = getProceduralToothPosition(sequentialNumber, isKidMode);
  const proceduralRotation = getProceduralToothRotation(sequentialNumber, isKidMode);
  const proceduralScale: [number, number, number] = [1, 1, 1];

  // If no DB data, return procedural defaults
  if (!dbData) {
    return {
      position: proceduralPosition,
      rotation: proceduralRotation,
      scale: proceduralScale,
    };
  }

  // If DB data exists, use it as absolute values. Otherwise use procedural defaults.
  // We no longer use deltas.

  const position: [number, number, number] = dbData.position && dbData.position.length === 3
    ? [dbData.position[0], dbData.position[1], dbData.position[2]]
    : proceduralPosition;

  const rotation: [number, number, number] = dbData.rotation && dbData.rotation.length === 3
    ? [dbData.rotation[0], dbData.rotation[1], dbData.rotation[2]]
    : proceduralRotation;

  const scale: [number, number, number] = dbData.scale && dbData.scale.length === 3
    ? [dbData.scale[0], dbData.scale[1], dbData.scale[2]]
    : proceduralScale;

  return { position, rotation, scale };
}

/**
 * Calculates the effective transform for a gum by combining procedural defaults with database deltas.
 *
 * @param gumType - 'upper' or 'lower'
 * @param dbData - The transform data from the database (deltas)
 * @returns The final effective transform { position, rotation, scale }
 */
export function calculateGumEffectiveTransform(
  gumType: 'upper' | 'lower',
  dbData: DbTransformData | null
): TransformData {
  console.log(`[calculateGumEffectiveTransform] Called for ${gumType} gum with dbData:`, dbData);

  const isUpper = gumType === 'upper';
  const baseYPosition = isUpper ? 1.5 : -1.5;
  const baseXRotation = isUpper ? Math.PI / 2 : -Math.PI / 2;

  const proceduralPosition: [number, number, number] = [0, baseYPosition, 0];
  const proceduralRotation: [number, number, number] = [baseXRotation, 0, 0];
  const proceduralScale: [number, number, number] = [1, 1, 1];

  console.log(`[calculateGumEffectiveTransform] ${gumType} gum procedural defaults:`, {
    proceduralPosition,
    proceduralRotation,
    proceduralScale,
  });

  if (!dbData) {
    console.log(`[calculateGumEffectiveTransform] ${gumType} gum: No DB data, returning procedural defaults`);
    return {
      position: proceduralPosition,
      rotation: proceduralRotation,
      scale: proceduralScale,
    };
  }

  const position: [number, number, number] = dbData.position && dbData.position.length === 3
    ? [dbData.position[0], dbData.position[1], dbData.position[2]]
    : proceduralPosition;

  const rotation: [number, number, number] = dbData.rotation && dbData.rotation.length === 3
    ? [dbData.rotation[0], dbData.rotation[1], dbData.rotation[2]]
    : proceduralRotation;

  const scale: [number, number, number] = dbData.scale && dbData.scale.length === 3
    ? [dbData.scale[0], dbData.scale[1], dbData.scale[2]]
    : proceduralScale;

  const result = { position, rotation, scale };
  console.log(`[calculateGumEffectiveTransform] ${gumType} gum final effective transform:`, result);

  return result;
}