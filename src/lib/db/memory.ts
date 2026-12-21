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

export function resetMemory(): void {
  memory.skills.clear();
  memory.items.clear();
  memory.collections.clear();
}
