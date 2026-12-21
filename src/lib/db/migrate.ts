import 'dotenv/config';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

async function main(): Promise<void> {
  if (!process.env.DATABASE_URL) {
    console.log('DATABASE_URL is not set; skipping migrations.');
    return;
  }
  const client = postgres(process.env.DATABASE_URL, { max: 1 });
  await migrate(drizzle(client), { migrationsFolder: 'drizzle' });
  await client.end();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
