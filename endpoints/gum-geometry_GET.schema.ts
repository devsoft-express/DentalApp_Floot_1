import { z } from "zod";
import superjson from 'superjson';
import { Selectable } from "kysely";
import { GumGeometries, GumTypeArrayValues } from "../helpers/dentalSchema";

// Schema refresh: position, rotation, scale fields now recognized from helpers/dentalSchema

// Query params come as strings, but gumType is a string enum so it works directly
export const schema = z.object({
  gumType: z.enum(GumTypeArrayValues),
});

export type InputType = z.infer<typeof schema>;

// Output can be null if not found
export type OutputType = (Omit<Selectable<GumGeometries>, 'positions' | 'indices' | 'position' | 'rotation' | 'scale'> & {
  positions: number[] | null;
  indices: number[] | null;
  position: number[] | null;
  rotation: number[] | null;
  scale: number[] | null;
}) | null;

export const getGumGeometry = async (params: InputType, init?: RequestInit): Promise<OutputType> => {
  const searchParams = new URLSearchParams({
    gumType: params.gumType,
  });

  const result = await fetch(`/_api/gum-geometry?${searchParams.toString()}`, {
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