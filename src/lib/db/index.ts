import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

export const hasDatabase = Boolean(process.env.DATABASE_URL);

const client = hasDatabase ? postgres(process.env.DATABASE_URL!, { max: 5 }) : null;

export const db: PostgresJsDatabase<typeof schema> | null = client
  ? drizzle(client, { schema })
  : null;
