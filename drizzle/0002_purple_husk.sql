ALTER TABLE "screenplay_revision" ALTER COLUMN "created_at" SET DATA TYPE datetime;--> statement-breakpoint
ALTER TABLE "screenplay_revision" ADD COLUMN "updated_at" datetime NOT NULL;