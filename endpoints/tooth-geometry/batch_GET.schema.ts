import { z } from "zod";
import superjson from 'superjson';
import { Selectable } from "kysely";
import { ToothGeometries } from "../../helpers/dentalSchema";

// Schema refresh: position, rotation, scale fields now recognized from helpers/dentalSchema

// Query params come as strings, so we need custom preprocessing
// to handle "true"/"false" strings correctly (Boolean("false") would return true)
export const schema = z.object({
  isPrimary: z.preprocess(
    (val) => {
      if (val === undefined) return false; // default case
      if (typeof val === 'boolean') return val;
      if (typeof val === 'string') return val.toLowerCase() === 'true';
      return false;
    },
    z.boolean()
  ),
});

export type InputType = z.infer<typeof schema>;

// Output is an array of tooth geometries
// We reuse the structure from the single endpoint but wrap it in an array
export type ToothGeometryResult = Omit<Selectable<ToothGeometries>, 'positions' | 'indices' | 'position' | 'rotation' | 'scale'> & {
  positions: number[];
  indices: number[];
  position: number[] | null;
  rotation: number[] | null;
  scale: number[] | null;
};

export type OutputType = ToothGeometryResult[];

export const getBatchToothGeometry = async (params: InputType, init?: RequestInit): Promise<OutputType> => {
  // We manually construct the search params
  const searchParams = new URLSearchParams({
    isPrimary: params.isPrimary.toString(),
  });

  const result = await fetch(`/_api/tooth-geometry/batch?${searchParams.toString()}`, {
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