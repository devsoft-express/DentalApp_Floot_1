import { Kysely, CamelCasePlugin } from 'kysely';
import { PostgresJSDialect } from 'kysely-postgres-js';
import { DB } from './dentalSchema';
import postgres from 'postgres';

// Ensure the environment variable is available or fallback/error appropriately in a real scenario.
// In Floot, we assume the env var is injected.
const connectionString = process.env.DENTALAPPSUPABASECONNECTIONSTRING_CONNECTION_STRING;

if (!connectionString) {
  console.warn(
    'DENTALAPPSUPABASECONNECTIONSTRING_CONNECTION_STRING is not defined. Database connection may fail.'
  );
}

export const dentalDb = new Kysely<DB>({
  plugins: [new CamelCasePlugin()],
  dialect: new PostgresJSDialect({
    postgres: postgres(connectionString || '', {
      prepare: false,
      idle_timeout: 10,
      max: 3,
    }),
  }),
});