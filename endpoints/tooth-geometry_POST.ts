import { schema, OutputType } from "./tooth-geometry_POST.schema";
import superjson from 'superjson';
import { dentalDb } from "../helpers/dentalDb";

// Schema refresh: position, rotation, scale fields now recognized from helpers/dentalSchema

export async function handle(request: Request) {
  try {
    const json = superjson.parse(await request.text());
    const input = schema.parse(json);
    
    console.log('[tooth-geometry_POST] Received request with data:', {
      toothNumber: input.toothNumber,
      positionsLength: input.positions?.length,
      indicesLength: input.indices?.length,
      position: input.position,
      rotation: input.rotation,
      scale: input.scale,
    });

    // Prepare values
    const values = {
      toothNumber: input.toothNumber,
      positions: input.positions ? JSON.stringify(input.positions) : null,
      indices: input.indices ? JSON.stringify(input.indices) : null,
      position: input.position ? JSON.stringify(input.position) : null,
      rotation: input.rotation ? JSON.stringify(input.rotation) : null,
      scale: input.scale ? JSON.stringify(input.scale) : null,
      updatedAt: new Date(),
    };

    // We use onConflict to upsert based on the toothNumber primary key.
    const result = await dentalDb
      .insertInto('toothGeometries')
      .values(values)
      .onConflict((oc) => oc
        .column('toothNumber')
        .doUpdateSet(values)
      )
      .returningAll()
      .executeTakeFirstOrThrow();

    // Parse the JSON fields back for the response
    const output: OutputType = {
      ...result,
      positions: result.positions ? (typeof result.positions === 'string' ? JSON.parse(result.positions) : result.positions as number[]) : null,
      indices: result.indices ? (typeof result.indices === 'string' ? JSON.parse(result.indices) : result.indices as number[]) : null,
      position: result.position ? (typeof result.position === 'string' ? JSON.parse(result.position) : result.position as number[]) : null,
      rotation: result.rotation ? (typeof result.rotation === 'string' ? JSON.parse(result.rotation) : result.rotation as number[]) : null,
      scale: result.scale ? (typeof result.scale === 'string' ? JSON.parse(result.scale) : result.scale as number[]) : null,
    };

    return new Response(superjson.stringify(output satisfies OutputType));
  } catch (error) {
    if (error instanceof Error) {
      return new Response(superjson.stringify({ error: error.message }), { status: 400 });
    }
    return new Response(superjson.stringify({ error: "Unknown error occurred" }), { status: 500 });
  }
}