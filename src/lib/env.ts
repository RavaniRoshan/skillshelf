import { z } from 'zod';

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  AUTH_SECRET: z.string().min(1),
  AUTH_GITHUB_ID: z.string().min(1),
  AUTH_GITHUB_SECRET: z.string().min(1),
  ALLOWED_GITHUB_LOGIN: z.string().min(1),
  VERCEL_OIDC_TOKEN: z.string().optional(),
  GITHUB_TOKEN: z.string().optional(),
  APP_URL: z.string().url().optional(),
});

export type ServerEnv = z.infer<typeof schema>;

let cached: ServerEnv | null = null;

/** Validate server variables once, on first use. Never call from a client component. */
export function getServerEnv(): ServerEnv {
  if (!cached) cached = schema.parse(process.env);
  return cached;
}
