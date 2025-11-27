import { z } from "zod";

/**
 * Valid permanent tooth numbers according to ISO 3950 (FDI notation)
 * Quadrants: 1 (upper right), 2 (upper left), 3 (lower left), 4 (lower right)
 * Teeth numbered 1-8 in each quadrant
 */
export const PERMANENT_TOOTH_NUMBERS = [
  11, 12, 13, 14, 15, 16, 17, 18, // Upper right
  21, 22, 23, 24, 25, 26, 27, 28, // Upper left
  31, 32, 33, 34, 35, 36, 37, 38, // Lower left
  41, 42, 43, 44, 45, 46, 47, 48, // Lower right
] as const;

/**
 * Valid primary (deciduous) tooth numbers according to ISO 3950 (FDI notation)
 * Quadrants: 5 (upper right), 6 (upper left), 7 (lower left), 8 (lower right)
 * Teeth numbered 1-5 in each quadrant
 */
export const PRIMARY_TOOTH_NUMBERS = [
  51, 52, 53, 54, 55, // Upper right
  61, 62, 63, 64, 65, // Upper left
  71, 72, 73, 74, 75, // Lower left
  81, 82, 83, 84, 85, // Lower right
] as const;

/**
 * All valid ISO 3950 tooth numbers
 */
export const ALL_TOOTH_NUMBERS = [
  ...PERMANENT_TOOTH_NUMBERS,
  ...PRIMARY_TOOTH_NUMBERS,
] as const;

/**
 * Type for valid tooth numbers
 */
export type ToothNumber = typeof ALL_TOOTH_NUMBERS[number];

/**
 * Checks if a given tooth number is valid according to ISO 3950
 */
export function isValidToothNumber(toothNumber: number): toothNumber is ToothNumber {
  return (ALL_TOOTH_NUMBERS as readonly number[]).includes(toothNumber);
}

/**
 * Determines if a tooth number represents a primary (deciduous) tooth
 * Primary teeth have numbers starting with 5, 6, 7, or 8 (51-85)
 */
export function isPrimaryTooth(toothNumber: number): boolean {
  return toothNumber >= 51 && toothNumber <= 85;
}

/**
 * Determines if a tooth number represents a permanent tooth
 * Permanent teeth have numbers starting with 1, 2, 3, or 4 (11-48)
 */
export function isPermanentTooth(toothNumber: number): boolean {
  return toothNumber >= 11 && toothNumber <= 48;
}

/**
 * Zod schema for validating ISO 3950 tooth numbers
 */
export const toothNumberSchema = z.number().refine(isValidToothNumber, {
  message: `Tooth number must be a valid ISO 3950 number. Permanent: ${PERMANENT_TOOTH_NUMBERS.join(', ')}. Primary: ${PRIMARY_TOOTH_NUMBERS.join(', ')}.`,
});