import type { MemoryStore } from './types';

export const memory: MemoryStore = {
  skills: new Map(),
  items: new Map(),
  collections: new Map(),
};

export function resetMemory(): void {
  memory.skills.clear();
  memory.items.clear();
  memory.collections.clear();
}
