import { asc, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import type { Collection, StoredSkill } from './types';
import { db } from './index';
import { memoryStore } from './memory';
import { collections, libraryItems, skills } from './schema';
import type {
  Audit,
  ItemPatch,
  LibraryEntry,
  LibraryItem,
  ListFilters,
  SaveInput,
  SkillFacts,
  Status,
  Verdict,
} from '@/lib/library';

const statusSchema = z.enum(['want', 'trying', 'active', 'archived']);
const verdictSchema = z.enum(['use-again', 'unsure', 'avoid']);

type SkillRow = typeof skills.$inferSelect;
type ItemRow = typeof libraryItems.$inferSelect;
type CollectionRow = typeof collections.$inferSelect;

const iso = (value: Date | string | null): string | null =>
  value instanceof Date ? value.toISOString() : value;

function rowToFacts(row: SkillRow): StoredSkill {
  return {
    id: row.id,
    sourceType: row.sourceType as SkillFacts['sourceType'],
    source: row.source,
    slug: row.slug,
    name: row.name,
    installs: row.installs,
    description: row.description,
    installUrl: row.installUrl,
    repoUrl: row.repoUrl,
    stars: row.stars,
    lastCommitAt: iso(row.lastCommitAt),
    archived: row.archived,
    license: row.license,
    skillMd: row.skillMd,
    skillMdBytes: row.skillMdBytes,
    contentHash: row.contentHash,
    isDuplicate: row.isDuplicate,
    audits: (row.audits ?? []) as Audit[],
    fetchedFrom: row.fetchedFrom as SkillFacts['fetchedFrom'],
    lastSyncedAt: iso(row.lastSyncedAt)!,
    lastSyncError: row.lastSyncError,
  };
}

function factsToRow(facts: SkillFacts, lastSyncError: string | null = null): typeof skills.$inferInsert {
  return {
    id: facts.id,
    sourceType: facts.sourceType,
    source: facts.source,
    slug: facts.slug,
    name: facts.name,
    installs: facts.installs,
    description: facts.description,
    installUrl: facts.installUrl,
    repoUrl: facts.repoUrl,
    stars: facts.stars,
    lastCommitAt: facts.lastCommitAt ? new Date(facts.lastCommitAt) : null,
    archived: facts.archived,
    license: facts.license,
    skillMd: facts.skillMd,
    skillMdBytes: facts.skillMdBytes,
    contentHash: facts.contentHash,
    isDuplicate: facts.isDuplicate,
    audits: facts.audits,
    fetchedFrom: facts.fetchedFrom,
    lastSyncedAt: new Date(facts.lastSyncedAt),
    lastSyncError,
  };
}

function rowToItem(row: ItemRow): LibraryItem {
  return {
    skillId: row.skillId,
    status: row.status as Status,
    verdict: (row.verdict as Verdict | null) ?? null,
    notes: row.notes,
    tags: row.tags,
    collectionSlug: row.collectionSlug,
    savedAt: iso(row.savedAt)!,
  };
}

function rowToCollection(row: CollectionRow): Collection {
  return { slug: row.slug, name: row.name, color: row.color, sortOrder: row.sortOrder };
}

/** Insert or refresh cached upstream facts; owner fields live elsewhere. */
export async function upsertSkill(facts: SkillFacts): Promise<void> {
  if (!db) {
    memoryStore().skills.set(facts.id, { ...facts, lastSyncError: null });
    return;
  }
  const values = factsToRow(facts);
  await db
    .insert(skills)
    .values(values)
    .onConflictDoUpdate({ target: skills.id, set: values });
}

export async function getSkill(skillId: string): Promise<StoredSkill | null> {
  if (!db) return memoryStore().skills.get(skillId) ?? null;
  const rows = await db.select().from(skills).where(eq(skills.id, skillId)).limit(1);
  return rows[0] ? rowToFacts(rows[0]) : null;
}

/** Record a refresh failure without touching cached facts. */
export async function setSyncError(skillId: string, error: string | null): Promise<void> {
  if (!db) {
    const stored = memoryStore().skills.get(skillId);
    if (stored) memoryStore().skills.set(skillId, { ...stored, lastSyncError: error });
    return;
  }
  await db.update(skills).set({ lastSyncError: error }).where(eq(skills.id, skillId));
}

const saveSchema = z.object({
  skillId: z.string().min(1),
  status: statusSchema.default('want'),
  verdict: verdictSchema.nullable().optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
  collectionSlug: z.string().nullable().optional(),
});

/** Insert a library item once. Re-saving never overwrites owner fields. */
export async function saveLibraryItem(input: SaveInput): Promise<LibraryItem> {
  const parsed = saveSchema.parse(input);
  if (!db) {
    const existing = memoryStore().items.get(parsed.skillId);
    if (existing) return existing;
    const item: LibraryItem = {
      skillId: parsed.skillId,
      status: parsed.status,
      verdict: parsed.verdict ?? null,
      notes: parsed.notes ?? '',
      tags: parsed.tags ?? [],
      collectionSlug: parsed.collectionSlug ?? null,
      savedAt: new Date().toISOString(),
    };
    memoryStore().items.set(item.skillId, item);
    return item;
  }

  await db
    .insert(libraryItems)
    .values({
      skillId: parsed.skillId,
      status: parsed.status,
      verdict: parsed.verdict ?? null,
      notes: parsed.notes ?? '',
      tags: parsed.tags ?? [],
      collectionSlug: parsed.collectionSlug ?? null,
    })
    .onConflictDoNothing();
  const rows = await db.select().from(libraryItems).where(eq(libraryItems.skillId, parsed.skillId)).limit(1);
  return rowToItem(rows[0]);
}

export async function getLibraryItem(skillId: string): Promise<LibraryItem | null> {
  if (!db) return memoryStore().items.get(skillId) ?? null;
  const rows = await db.select().from(libraryItems).where(eq(libraryItems.skillId, skillId)).limit(1);
  return rows[0] ? rowToItem(rows[0]) : null;
}

const patchSchema = z.object({
  status: statusSchema.optional(),
  verdict: verdictSchema.nullable().optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
  collectionSlug: z.string().nullable().optional(),
});

export async function updateLibraryItem(skillId: string, patch: ItemPatch): Promise<LibraryItem> {
  const values = patchSchema.parse(patch);
  if (!db) {
    const current = memoryStore().items.get(skillId);
    if (!current) throw new Error(`Library item not found: ${skillId}`);
    const updated = { ...current, ...values };
    memoryStore().items.set(skillId, updated);
    return updated;
  }
  const rows = await db
    .update(libraryItems)
    .set(values)
    .where(eq(libraryItems.skillId, skillId))
    .returning();
  if (!rows[0]) throw new Error(`Library item not found: ${skillId}`);
  return rowToItem(rows[0]);
}

export async function deleteLibraryItem(skillId: string): Promise<void> {
  if (!db) {
    memoryStore().items.delete(skillId);
    return;
  }
  await db.delete(libraryItems).where(eq(libraryItems.skillId, skillId));
}

function matchesFilters(entry: LibraryEntry, filters: ListFilters): boolean {
  const { item, facts } = entry;
  if (filters.status && item.status !== filters.status) return false;
  if (filters.tag && !item.tags.includes(filters.tag)) return false;
  if (filters.collection && item.collectionSlug !== filters.collection) return false;
  const q = filters.q?.trim().toLowerCase();
  if (q) {
    const haystack = `${facts.name} ${facts.description ?? ''} ${item.notes} ${item.tags.join(' ')}`.toLowerCase();
    if (!haystack.includes(q)) return false;
  }
  return true;
}

function sortEntries(entries: LibraryEntry[], sort: ListFilters['sort']): LibraryEntry[] {
  const value = (entry: LibraryEntry): string | number => {
    switch (sort) {
      case 'installs':
        return entry.facts.installs ?? -1;
      case 'stars':
        return entry.facts.stars ?? -1;
      case 'name':
        return entry.facts.name.toLowerCase();
      default:
        return entry.item.savedAt;
    }
  };
  return [...entries].sort((a, b) => {
    const av = value(a);
    const bv = value(b);
    if (typeof av === 'number' && typeof bv === 'number') return bv - av;
    return String(bv).localeCompare(String(av));
  });
}

export async function listLibraryItems(filters: ListFilters = {}): Promise<LibraryEntry[]> {
  let entries: LibraryEntry[];
  if (!db) {
    entries = [...memoryStore().items.values()].flatMap((item) => {
      const stored = memoryStore().skills.get(item.skillId);
      return stored ? [{ item, facts: stored as SkillFacts }] : [];
    });
  } else {
    const [items, facts] = await Promise.all([
      db.select().from(libraryItems).orderBy(desc(libraryItems.savedAt)),
      db.select().from(skills),
    ]);
    const byId = new Map(facts.map((row) => [row.id, rowToFacts(row)]));
    entries = items.flatMap((row) => {
      const found = byId.get(row.skillId);
      return found ? [{ item: rowToItem(row), facts: found as SkillFacts }] : [];
    });
  }
  return sortEntries(entries.filter((entry) => matchesFilters(entry, filters)), filters.sort ?? 'saved');
}

export async function listCollections(): Promise<Collection[]> {
  if (!db) return [...memoryStore().collections.values()].sort((a, b) => a.sortOrder - b.sortOrder);
  const rows = await db.select().from(collections).orderBy(asc(collections.sortOrder));
  return rows.map(rowToCollection);
}

export function collectionSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function createCollection(name: string, color: string | null = null): Promise<Collection> {
  const slug = collectionSlug(name);
  if (!slug) throw new Error('Collection name must contain letters or numbers');
  if (!db) {
    if (memoryStore().collections.has(slug)) throw new Error(`Collection slug already exists: ${slug}`);
    const collection = { slug, name, color, sortOrder: memoryStore().collections.size };
    memoryStore().collections.set(slug, collection);
    return collection;
  }
  const rows = await db
    .insert(collections)
    .values({ slug, name, color })
    .onConflictDoNothing()
    .returning();
  if (!rows[0]) throw new Error(`Collection slug already exists: ${slug}`);
  return rowToCollection(rows[0]);
}

export async function updateCollection(
  slug: string,
  patch: { name?: string; color?: string | null; sortOrder?: number },
): Promise<Collection> {
  if (!db) {
    const current = memoryStore().collections.get(slug);
    if (!current) throw new Error(`Collection not found: ${slug}`);
    const updated = { ...current, ...patch };
    memoryStore().collections.set(slug, updated);
    return updated;
  }
  const rows = await db.update(collections).set(patch).where(eq(collections.slug, slug)).returning();
  if (!rows[0]) throw new Error(`Collection not found: ${slug}`);
  return rowToCollection(rows[0]);
}

export async function deleteCollection(slug: string): Promise<void> {
  if (!db) {
    memoryStore().collections.delete(slug);
    for (const [id, item] of memoryStore().items) {
      if (item.collectionSlug === slug) memoryStore().items.set(id, { ...item, collectionSlug: null });
    }
    return;
  }
  await db.delete(collections).where(eq(collections.slug, slug));
}
