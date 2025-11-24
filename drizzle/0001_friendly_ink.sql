CREATE TABLE "movies_movie" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp NOT NULL,
	"updated_at" timestamp NOT NULL,
	"title" varchar(255) NOT NULL,
	"release_date" date,
	"genre" varchar(100),
	"language" varchar(100),
	"duration_minutes" integer,
	"total_budget" numeric,
	"box_office_collection" numeric,
	"description" text,
	"poster_url" varchar(255),
	"is_active" boolean NOT NULL,
	"display_picture" varchar(255) NOT NULL,
	"cower_picture" varchar(255),
	"production_house_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "production_house_productionhouse" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp NOT NULL,
	"updated_at" timestamp NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text,
	"gst_number" varchar(24),
	"pan_card" varchar(24),
	"founded_date" date,
	"renewal_date" date,
	"headquarters" varchar(255),
	"website" varchar(200),
	"email" varchar(1024),
	"contact_number" varchar(20),
	"founder_names" jsonb,
	"awards" jsonb,
	"registered_movies" jsonb,
	"office_address" varchar,
	"mask_bank_details" boolean NOT NULL,
	"bank_name" varchar(255),
	"bank_account_number" varchar(50),
	"ifsc_code" varchar(15),
	"upi_id" varchar(100),
	"profile_picture" varchar(100),
	"certificate" varchar(100),
	"is_active" boolean NOT NULL,
	"created_user_id" uuid
);
--> statement-breakpoint
CREATE TABLE "screenplay" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"movie_id" uuid NOT NULL,
	"author_id" uuid NOT NULL,
	"title" varchar(255) NOT NULL,
	"logline" text,
	"genre" varchar(100),
	"content" text NOT NULL,
	"content_json" jsonb,
	"word_count" integer DEFAULT 0 NOT NULL,
	"page_count" integer DEFAULT 0 NOT NULL,
	"scene_count" integer DEFAULT 0 NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"published_revision_id" uuid,
	"imported_from" varchar(255),
	"import_filename" varchar(255),
	"import_format" varchar(50),
	"is_shared" boolean DEFAULT false NOT NULL,
	"locked_by" uuid,
	"locked_at" timestamp,
	"content_hash" varchar(128),
	"created_at" timestamp NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "screenplay_revision" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"screenplay_id" uuid NOT NULL,
	"author_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"note" text,
	"content" text NOT NULL,
	"content_json" jsonb NOT NULL,
	"created_at" timestamp NOT NULL
);
--> statement-breakpoint
ALTER TABLE "screenplay" ADD CONSTRAINT "screenplay_movie_id_movies_movie_id_fk" FOREIGN KEY ("movie_id") REFERENCES "public"."movies_movie"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "screenplay" ADD CONSTRAINT "screenplay_author_id_oauth_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."oauth_users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "screenplay" ADD CONSTRAINT "screenplay_locked_by_oauth_users_id_fk" FOREIGN KEY ("locked_by") REFERENCES "public"."oauth_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "screenplay_revision" ADD CONSTRAINT "screenplay_revision_screenplay_id_screenplay_id_fk" FOREIGN KEY ("screenplay_id") REFERENCES "public"."screenplay"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "screenplay_revision" ADD CONSTRAINT "screenplay_revision_author_id_oauth_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."oauth_users"("id") ON DELETE no action ON UPDATE no action;