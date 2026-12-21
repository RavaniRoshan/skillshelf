import { sql } from 'drizzle-orm';
import { boolean, check, index, integer, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

export const collections = pgTable('collections', {
  slug: text('slug').primaryKey(),
  name: text('name').notNull(),
  color: text('color'),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const skills = pgTable('skills', {
  id: text('id').primaryKey(),
  sourceType: text('source_type').notNull(),
  source: text('source').notNull(),
  slug: text('slug').notNull(),
  name: text('name').notNull(),
  installs: integer('installs'),
  description: text('description'),
  installUrl: text('install_url'),
  repoUrl: text('repo_url'),
  stars: integer('stars'),
  lastCommitAt: timestamp('last_commit_at', { withTimezone: true }),
  archived: boolean('archived'),
  license: text('license'),
  skillMd: text('skill_md'),
  skillMdBytes: integer('skill_md_bytes'),
  contentHash: text('content_hash'),
  isDuplicate: boolean('is_duplicate').notNull().default(false),
  audits: jsonb('audits').notNull().default([]),
  fetchedFrom: text('fetched_from'),
  lastSyncedAt: timestamp('last_synced_at', { withTimezone: true }).notNull(),
  lastSyncError: text('last_sync_error'),
});

export const libraryItems = pgTable(
  'library_items',
  {
    skillId: text('skill_id')
      .primaryKey()
      .references(() => skills.id, { onDelete: 'cascade' }),
    status: text('status').notNull().default('want'),
    verdict: text('verdict'),
    notes: text('notes').notNull().default(''),
    tags: text('tags')
      .array()
      .notNull()
      .default([]),
    collectionSlug: text('collection_slug').references(() => collections.slug, { onDelete: 'set null' }),
    savedAt: timestamp('saved_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('library_items_status_idx').on(table.status),
    index('library_items_collection_idx').on(table.collectionSlug),
    index('library_items_tags_idx').using('gin', table.tags),
    check('library_items_status_check', sql`${table.status} in ('want','trying','active','archived')`),
    check(
      'library_items_verdict_check',
      sql`${table.verdict} is null or ${table.verdict} in ('use-again','unsure','avoid')`,
    ),
  ],
);
