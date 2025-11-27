import { z } from "zod";
import superjson from 'superjson';
import { Selectable } from "kysely";
import { ToothGeometries } from "../helpers/dentalSchema";
import { toothNumberSchema } from "../helpers/iso3950ToothNumbers";

// Schema refresh: position, rotation, scale fields now recognized from helpers/dentalSchema

export const schema = z.object({
  toothNumber: toothNumberSchema,
  positions: z.array(z.number()).optional(),
  indices: z.array(z.number()).optional(),
  position: z.array(z.number()).length(3).optional(),
  rotation: z.array(z.number()).length(3).optional(),
  scale: z.array(z.number()).length(3).optional(),
});

export type InputType = z.infer<typeof schema>;

// We override the Json types from the DB schema to be specific types
export type OutputType = Omit<Selectable<ToothGeometries>, 'positions' | 'indices' | 'position' | 'rotation' | 'scale'> & {
  positions: number[] | null;
  indices: number[] | null;
  position: number[] | null;
  rotation: number[] | null;
  scale: number[] | null;
};

export const postToothGeometry = async (body: InputType, init?: RequestInit): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/tooth-geometry`, {
    method: "POST",
    body: superjson.stringify(validatedInput),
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