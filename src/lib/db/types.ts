import type { LibraryItem, SkillFacts } from '@/lib/library';

export type Collection = {
  slug: string;
  name: string;
  color: string | null;
  sortOrder: number;
};

export type StoredSkill = SkillFacts & { lastSyncError: string | null };

export type MemoryStore = {
  skills: Map<string, StoredSkill>;
  items: Map<string, LibraryItem>;
  collections: Map<string, Collection>;
};
