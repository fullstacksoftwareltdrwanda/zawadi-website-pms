import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_properties_category" AS ENUM('residential', 'commercial', 'developments', 'land');
  CREATE TYPE "public"."enum_properties_furnished" AS ENUM('fully_furnished', 'semi_furnished', 'unfurnished');
  CREATE TYPE "public"."enum_features_kind" AS ENUM('feature', 'amenity', 'ideal_for');
  CREATE TYPE "public"."enum_posts_category" AS ENUM('news', 'guides', 'design', 'rental');
  CREATE TYPE "public"."enum_faqs_category" AS ENUM('general', 'buying', 'selling', 'renting', 'developments');
  ALTER TYPE "public"."enum_media_usage" ADD VALUE 'blog' BEFORE 'general';
  ALTER TYPE "public"."enum_properties_property_type" ADD VALUE 'townhouse' BEFORE 'studio';
  ALTER TYPE "public"."enum_properties_property_type" ADD VALUE 'semi_detached' BEFORE 'studio';
  ALTER TYPE "public"."enum_properties_property_type" ADD VALUE 'retail' BEFORE 'commercial';
  ALTER TYPE "public"."enum_properties_property_type" ADD VALUE 'industrial' BEFORE 'land';
  CREATE TABLE "posts_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"photo_id" integer NOT NULL
  );
  
  CREATE TABLE "posts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"category" "enum_posts_category" DEFAULT 'guides',
  	"author_name" varchar DEFAULT 'ZAWADI HOMES',
  	"cover_id" integer,
  	"youtube_url" varchar,
  	"instagram_url" varchar,
  	"published" boolean DEFAULT false,
  	"published_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "posts_locales" (
  	"title" varchar NOT NULL,
  	"excerpt" varchar,
  	"content" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "faqs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"category" "enum_faqs_category" DEFAULT 'general',
  	"sort" numeric DEFAULT 0,
  	"published" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "faqs_locales" (
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "users" ALTER COLUMN "must_change_password" SET DEFAULT false;
  ALTER TABLE "locations" ALTER COLUMN "level" SET DEFAULT 'sector';
  ALTER TABLE "features" ALTER COLUMN "slug" DROP NOT NULL;
  ALTER TABLE "features" ALTER COLUMN "icon" DROP NOT NULL;
  ALTER TABLE "properties" ALTER COLUMN "slug" DROP NOT NULL;
  ALTER TABLE "properties" ALTER COLUMN "reference" DROP NOT NULL;
  ALTER TABLE "properties" ALTER COLUMN "property_type" SET DEFAULT 'house';
  ALTER TABLE "properties" ALTER COLUMN "price_period" DROP NOT NULL;
  ALTER TABLE "properties" ALTER COLUMN "price" SET DEFAULT 0;
  ALTER TABLE "properties" ALTER COLUMN "price" DROP NOT NULL;
  ALTER TABLE "properties" ALTER COLUMN "district_id" DROP NOT NULL;
  ALTER TABLE "properties_locales" ALTER COLUMN "description" DROP NOT NULL;
  ALTER TABLE "developments" ALTER COLUMN "slug" DROP NOT NULL;
  ALTER TABLE "developments" ALTER COLUMN "cover_id" DROP NOT NULL;
  ALTER TABLE "developments" ALTER COLUMN "district_id" DROP NOT NULL;
  ALTER TABLE "features" ADD COLUMN "kind" "enum_features_kind" DEFAULT 'feature' NOT NULL;
  ALTER TABLE "properties" ADD COLUMN "category" "enum_properties_category" DEFAULT 'residential';
  ALTER TABLE "properties" ADD COLUMN "instagram_url" varchar;
  ALTER TABLE "properties" ADD COLUMN "location_text" varchar;
  ALTER TABLE "properties" ADD COLUMN "build_size_sqm" numeric;
  ALTER TABLE "properties" ADD COLUMN "parking_spaces" numeric;
  ALTER TABLE "properties" ADD COLUMN "floors" numeric;
  ALTER TABLE "properties" ADD COLUMN "year_built" numeric;
  ALTER TABLE "properties" ADD COLUMN "furnished" "enum_properties_furnished";
  ALTER TABLE "properties" ADD COLUMN "views" varchar;
  ALTER TABLE "properties" ADD COLUMN "zoning" varchar;
  ALTER TABLE "properties" ADD COLUMN "agent_id" integer;
  ALTER TABLE "properties_locales" ADD COLUMN "proximity" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "posts_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "faqs_id" integer;
  ALTER TABLE "settings" ADD COLUMN "default_visit_fee" numeric DEFAULT 0;
  ALTER TABLE "posts_gallery" ADD CONSTRAINT "posts_gallery_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts_gallery" ADD CONSTRAINT "posts_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts_locales" ADD CONSTRAINT "posts_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "faqs_locales" ADD CONSTRAINT "faqs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "posts_gallery_order_idx" ON "posts_gallery" USING btree ("_order");
  CREATE INDEX "posts_gallery_parent_id_idx" ON "posts_gallery" USING btree ("_parent_id");
  CREATE INDEX "posts_gallery_photo_idx" ON "posts_gallery" USING btree ("photo_id");
  CREATE UNIQUE INDEX "posts_slug_idx" ON "posts" USING btree ("slug");
  CREATE INDEX "posts_cover_idx" ON "posts" USING btree ("cover_id");
  CREATE INDEX "posts_published_idx" ON "posts" USING btree ("published");
  CREATE INDEX "posts_updated_at_idx" ON "posts" USING btree ("updated_at");
  CREATE INDEX "posts_created_at_idx" ON "posts" USING btree ("created_at");
  CREATE UNIQUE INDEX "posts_locales_locale_parent_id_unique" ON "posts_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "posts_locales_parent_id_idx" ON "posts_locales" USING btree ("_parent_id");
  CREATE INDEX "faqs_published_idx" ON "faqs" USING btree ("published");
  CREATE INDEX "faqs_updated_at_idx" ON "faqs" USING btree ("updated_at");
  CREATE INDEX "faqs_created_at_idx" ON "faqs" USING btree ("created_at");
  CREATE UNIQUE INDEX "faqs_locales_locale_parent_id_unique" ON "faqs_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "faqs_locales_parent_id_idx" ON "faqs_locales" USING btree ("_parent_id");
  ALTER TABLE "properties" ADD CONSTRAINT "properties_agent_id_team_members_id_fk" FOREIGN KEY ("agent_id") REFERENCES "public"."team_members"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "properties_agent_idx" ON "properties" USING btree ("agent_id");
  CREATE INDEX "payload_locked_documents_rels_posts_id_idx" ON "payload_locked_documents_rels" USING btree ("posts_id");
  CREATE INDEX "payload_locked_documents_rels_faqs_id_idx" ON "payload_locked_documents_rels" USING btree ("faqs_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "posts_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "posts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "posts_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "faqs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "faqs_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "posts_gallery" CASCADE;
  DROP TABLE "posts" CASCADE;
  DROP TABLE "posts_locales" CASCADE;
  DROP TABLE "faqs" CASCADE;
  DROP TABLE "faqs_locales" CASCADE;
  ALTER TABLE "properties" DROP CONSTRAINT "properties_agent_id_team_members_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_posts_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_faqs_fk";
  
  ALTER TABLE "properties" ALTER COLUMN "property_type" SET DATA TYPE text;
  DROP TYPE "public"."enum_properties_property_type";
  CREATE TYPE "public"."enum_properties_property_type" AS ENUM('house', 'apartment', 'studio', 'office', 'commercial', 'land');
  ALTER TABLE "properties" ALTER COLUMN "property_type" SET DATA TYPE "public"."enum_properties_property_type" USING "property_type"::"public"."enum_properties_property_type";
  ALTER TABLE "media" ALTER COLUMN "usage" SET DATA TYPE text;
  ALTER TABLE "media" ALTER COLUMN "usage" SET DEFAULT 'property'::text;
  DROP TYPE "public"."enum_media_usage";
  CREATE TYPE "public"."enum_media_usage" AS ENUM('property', 'development', 'team', 'testimonial', 'general');
  ALTER TABLE "media" ALTER COLUMN "usage" SET DEFAULT 'property'::"public"."enum_media_usage";
  ALTER TABLE "media" ALTER COLUMN "usage" SET DATA TYPE "public"."enum_media_usage" USING "usage"::"public"."enum_media_usage";
  DROP INDEX "properties_agent_idx";
  DROP INDEX "payload_locked_documents_rels_posts_id_idx";
  DROP INDEX "payload_locked_documents_rels_faqs_id_idx";
  ALTER TABLE "properties" ALTER COLUMN "property_type" DROP DEFAULT;
  ALTER TABLE "properties" ALTER COLUMN "price" DROP DEFAULT;
  ALTER TABLE "properties" ALTER COLUMN "price" SET NOT NULL;
  ALTER TABLE "properties" ALTER COLUMN "price_period" SET NOT NULL;
  ALTER TABLE "properties" ALTER COLUMN "district_id" SET NOT NULL;
  ALTER TABLE "properties" ALTER COLUMN "slug" SET NOT NULL;
  ALTER TABLE "properties" ALTER COLUMN "reference" SET NOT NULL;
  ALTER TABLE "properties_locales" ALTER COLUMN "description" SET NOT NULL;
  ALTER TABLE "developments" ALTER COLUMN "district_id" SET NOT NULL;
  ALTER TABLE "developments" ALTER COLUMN "cover_id" SET NOT NULL;
  ALTER TABLE "developments" ALTER COLUMN "slug" SET NOT NULL;
  ALTER TABLE "features" ALTER COLUMN "icon" SET NOT NULL;
  ALTER TABLE "features" ALTER COLUMN "slug" SET NOT NULL;
  ALTER TABLE "locations" ALTER COLUMN "level" DROP DEFAULT;
  ALTER TABLE "users" ALTER COLUMN "must_change_password" SET DEFAULT true;
  ALTER TABLE "properties" DROP COLUMN "category";
  ALTER TABLE "properties" DROP COLUMN "instagram_url";
  ALTER TABLE "properties" DROP COLUMN "location_text";
  ALTER TABLE "properties" DROP COLUMN "build_size_sqm";
  ALTER TABLE "properties" DROP COLUMN "parking_spaces";
  ALTER TABLE "properties" DROP COLUMN "floors";
  ALTER TABLE "properties" DROP COLUMN "year_built";
  ALTER TABLE "properties" DROP COLUMN "furnished";
  ALTER TABLE "properties" DROP COLUMN "views";
  ALTER TABLE "properties" DROP COLUMN "zoning";
  ALTER TABLE "properties" DROP COLUMN "agent_id";
  ALTER TABLE "properties_locales" DROP COLUMN "proximity";
  ALTER TABLE "features" DROP COLUMN "kind";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "posts_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "faqs_id";
  ALTER TABLE "settings" DROP COLUMN "default_visit_fee";
  DROP TYPE "public"."enum_properties_category";
  DROP TYPE "public"."enum_properties_furnished";
  DROP TYPE "public"."enum_features_kind";
  DROP TYPE "public"."enum_posts_category";
  DROP TYPE "public"."enum_faqs_category";`)
}
