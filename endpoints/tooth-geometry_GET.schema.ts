import { z } from "zod";
import superjson from 'superjson';
import { Selectable } from "kysely";
import { ToothGeometries } from "../helpers/dentalSchema";
import { toothNumberSchema } from "../helpers/iso3950ToothNumbers";

// Schema refresh: position, rotation, scale fields now recognized from helpers/dentalSchema

// Query params come as strings, so we coerce them
export const schema = z.object({
  toothNumber: z.coerce.number().pipe(toothNumberSchema),
});

export type InputType = z.infer<typeof schema>;

// Output can be null if not found
export type OutputType = (Omit<Selectable<ToothGeometries>, 'positions' | 'indices' | 'position' | 'rotation' | 'scale'> & {
  positions: number[] | null;
  indices: number[] | null;
  position: number[] | null;
  rotation: number[] | null;
  scale: number[] | null;
}) | null;

export const getToothGeometry = async (params: { toothNumber: number }, init?: RequestInit): Promise<OutputType> => {
  // We manually construct the search params to ensure types are converted to strings correctly for the URL
  const searchParams = new URLSearchParams({
    toothNumber: params.toothNumber.toString(),
  });

  const result = await fetch(`/_api/tooth-geometry?${searchParams.toString()}`, {
    method: "GET",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!result.ok) {
    const errorObject = superjson.parse<{ error: string }>(await result.text());
    throw new Error(errorObject.error);
  }
  return superjson.parse<OutputType>(await result.text());
};