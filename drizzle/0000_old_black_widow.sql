CREATE TABLE "collections" (
	"slug" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"color" text,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "library_items" (
	"skill_id" text PRIMARY KEY NOT NULL,
	"status" text DEFAULT 'want' NOT NULL,
	"verdict" text,
	"notes" text DEFAULT '' NOT NULL,
	"tags" text[] DEFAULT '{}' NOT NULL,
	"collection_slug" text,
	"saved_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "library_items_status_check" CHECK ("library_items"."status" in ('want','trying','active','archived')),
	CONSTRAINT "library_items_verdict_check" CHECK ("library_items"."verdict" is null or "library_items"."verdict" in ('use-again','unsure','avoid'))
);
--> statement-breakpoint
CREATE TABLE "skills" (
	"id" text PRIMARY KEY NOT NULL,
	"source_type" text NOT NULL,
	"source" text NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"installs" integer,
	"description" text,
	"install_url" text,
	"repo_url" text,
	"stars" integer,
	"last_commit_at" timestamp with time zone,
	"archived" boolean,
	"license" text,
	"skill_md" text,
	"skill_md_bytes" integer,
	"content_hash" text,
	"is_duplicate" boolean DEFAULT false NOT NULL,
	"audits" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"fetched_from" text,
	"last_synced_at" timestamp with time zone NOT NULL,
	"last_sync_error" text
);
--> statement-breakpoint
ALTER TABLE "library_items" ADD CONSTRAINT "library_items_skill_id_skills_id_fk" FOREIGN KEY ("skill_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "library_items" ADD CONSTRAINT "library_items_collection_slug_collections_slug_fk" FOREIGN KEY ("collection_slug") REFERENCES "public"."collections"("slug") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "library_items_status_idx" ON "library_items" USING btree ("status");--> statement-breakpoint
CREATE INDEX "library_items_collection_idx" ON "library_items" USING btree ("collection_slug");--> statement-breakpoint
CREATE INDEX "library_items_tags_idx" ON "library_items" USING gin ("tags");