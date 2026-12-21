import type { MemoryStore } from './types';

// Route handlers can be bundled separately, so the fallback store lives on globalThis
// to keep one shared store per server process.
const key = Symbol.for('skillshelf.memory-store');
const holder = globalThis as typeof globalThis & { [key]?: MemoryStore };

export const memory: MemoryStore = (holder[key] ??= {
  skills: new Map(),
  items: new Map(),
  collections: new Map(),
});

/**
 * The in-memory store is a development and test convenience. In production it would
 * silently lose data per serverless instance, so it requires DATABASE_URL unless
 * ALLOW_MEMORY_STORE=1 is set explicitly (E2E tests and demos).
 */
export function memoryStore(env: NodeJS.ProcessEnv = process.env): MemoryStore {
  const allowed =
    env.NODE_ENV !== 'production' || Boolean(env.DATABASE_URL) || env.ALLOW_MEMORY_STORE === '1';
  if (!allowed) {
    throw new Error(
      'DATABASE_URL is required in production. Set it, or set ALLOW_MEMORY_STORE=1 for a demo.',
    );
  }
  return memory;
}

export function resetMemory(): void {
  memory.skills.clear();
  memory.items.clear();
  memory.collections.clear();
}
