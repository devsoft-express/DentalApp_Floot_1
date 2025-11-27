import { ToothNumber, isPrimaryTooth } from "./iso3950ToothNumbers";

/**
 * Maps ISO 3950 tooth number to internal sequential numbering (1-32 for permanent, 1-20 for primary)
 * Used for compatibility with ProceduralDentalModel which uses sequential numbering
 */
export function iso3950ToSequential(isoNumber: ToothNumber): number {
  if (isPrimaryTooth(isoNumber)) {
    // Primary teeth: 51-55, 61-65, 71-75, 81-85 -> 1-20
    const quadrant = Math.floor(isoNumber / 10); // 5, 6, 7, or 8
    const position = isoNumber % 10; // 1-5
    
    // Quadrant 5 (upper right): 1-5
    // Quadrant 6 (upper left): 6-10
    // Quadrant 7 (lower left): 11-15
    // Quadrant 8 (lower right): 16-20
    return (quadrant - 5) * 5 + position;
  } else {
    // Permanent teeth: 11-18, 21-28, 31-38, 41-48 -> 1-32
    const quadrant = Math.floor(isoNumber / 10); // 1, 2, 3, or 4
    const position = isoNumber % 10; // 1-8
    
    // Quadrant 1 (upper right): 1-8
    // Quadrant 2 (upper left): 9-16
    // Quadrant 3 (lower left): 17-24
    // Quadrant 4 (lower right): 25-32
    return (quadrant - 1) * 8 + position;
  }
}

/**
 * Maps internal sequential numbering back to ISO 3950
 * @param sequentialNumber - 1-32 for permanent teeth, 1-20 for primary teeth
 * @param isPrimary - whether this is a primary tooth
 */
export function sequentialToIso3950(sequentialNumber: number, isPrimary: boolean): ToothNumber {
  if (isPrimary) {
    // 1-20 -> 51-55, 61-65, 71-75, 81-85
    const quadrant = Math.floor((sequentialNumber - 1) / 5) + 5; // 5, 6, 7, or 8
    const position = ((sequentialNumber - 1) % 5) + 1; // 1-5
    return (quadrant * 10 + position) as ToothNumber;
  } else {
    // 1-32 -> 11-18, 21-28, 31-38, 41-48
    const quadrant = Math.floor((sequentialNumber - 1) / 8) + 1; // 1, 2, 3, or 4
    const position = ((sequentialNumber - 1) % 8) + 1; // 1-8
    return (quadrant * 10 + position) as ToothNumber;
  }
}

/**
 * Gets all ISO 3950 tooth numbers for a given mode
 */
export function getIso3950ToothNumbers(isPrimary: boolean): ToothNumber[] {
  if (isPrimary) {
    return [
      51, 52, 53, 54, 55, // Upper right
      61, 62, 63, 64, 65, // Upper left
      71, 72, 73, 74, 75, // Lower left
      81, 82, 83, 84, 85, // Lower right
    ] as ToothNumber[];
  } else {
    return [
      11, 12, 13, 14, 15, 16, 17, 18, // Upper right
      21, 22, 23, 24, 25, 26, 27, 28, // Upper left
      31, 32, 33, 34, 35, 36, 37, 38, // Lower left
      41, 42, 43, 44, 45, 46, 47, 48, // Lower right
    ] as ToothNumber[];
  }
}

/**
 * Gets the quadrant information for an ISO 3950 tooth number
 */
export function getQuadrantInfo(isoNumber: ToothNumber): {
  name: string;
  teeth: ToothNumber[];
} {
  const quadrant = Math.floor(isoNumber / 10);
  const isPrimary = isPrimaryTooth(isoNumber);
  
  const quadrantNames = isPrimary
    ? {
        5: "Upper Right",
        6: "Upper Left",
        7: "Lower Left",
        8: "Lower Right",
      }
    : {
        1: "Upper Right",
        2: "Upper Left",
        3: "Lower Left",
        4: "Lower Right",
      };
  
  const teeth: ToothNumber[] = [];
  const teethPerQuadrant = isPrimary ? 5 : 8;
  
  for (let i = 1; i <= teethPerQuadrant; i++) {
    teeth.push((quadrant * 10 + i) as ToothNumber);
  }
  
    return {
    name: quadrantNames[quadrant as keyof typeof quadrantNames] || "Unknown",
    teeth,
  };
}