import { schema, OutputType } from "./tooth-geometry_GET.schema";
import superjson from 'superjson';
import { dentalDb } from "../helpers/dentalDb";

// Schema refresh: position, rotation, scale fields now recognized from helpers/dentalSchema

export async function handle(request: Request) {
  try {
    const url = new URL(request.url);
    const queryParams = Object.fromEntries(url.searchParams.entries());
    
    // Validate query params
    const input = schema.parse(queryParams);

    const result = await dentalDb
      .selectFrom('toothGeometries')
      .selectAll()
      .where('toothNumber', '=', input.toothNumber)
      .executeTakeFirst();

    if (!result) {
      return new Response(superjson.stringify(null satisfies OutputType));
    }

    // Parse the JSON fields back for the response
    const output: NonNullable<OutputType> = {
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