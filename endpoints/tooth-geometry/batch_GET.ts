import { schema, OutputType } from "./batch_GET.schema";
import superjson from 'superjson';
import { dentalDb } from "../../helpers/dentalDb";
import { PERMANENT_TOOTH_NUMBERS, PRIMARY_TOOTH_NUMBERS } from "../../helpers/iso3950ToothNumbers";

// Schema refresh: position, rotation, scale fields now recognized from helpers/dentalSchema

export async function handle(request: Request) {
  try {
    const url = new URL(request.url);
    const queryParams = Object.fromEntries(url.searchParams.entries());
    
    // Validate query params
    const input = schema.parse(queryParams);

    // Determine which teeth to fetch based on isPrimary flag
    const targetTeeth = input.isPrimary 
      ? PRIMARY_TOOTH_NUMBERS 
      : PERMANENT_TOOTH_NUMBERS;

    // Query the database for all requested teeth
    const results = await dentalDb
      .selectFrom('toothGeometries')
      .selectAll()
      .where('toothNumber', 'in', targetTeeth)
      .execute();

    // Parse the JSON fields back to arrays for the response
    // We map over the results to process each tooth geometry
    const output: OutputType = results.map(result => ({
      ...result,
      positions: typeof result.positions === 'string' ? JSON.parse(result.positions) : result.positions as number[],
      indices: typeof result.indices === 'string' ? JSON.parse(result.indices) : result.indices as number[],
      position: result.position ? (typeof result.position === 'string' ? JSON.parse(result.position) : result.position as number[]) : null,
      rotation: result.rotation ? (typeof result.rotation === 'string' ? JSON.parse(result.rotation) : result.rotation as number[]) : null,
      scale: result.scale ? (typeof result.scale === 'string' ? JSON.parse(result.scale) : result.scale as number[]) : null,
    }));

    return new Response(superjson.stringify(output satisfies OutputType));
  } catch (error) {
    if (error instanceof Error) {
      return new Response(superjson.stringify({ error: error.message }), { status: 400 });
    }
    return new Response(superjson.stringify({ error: "Unknown error occurred" }), { status: 500 });
  }
}