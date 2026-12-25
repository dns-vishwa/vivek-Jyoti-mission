import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_activities_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__activities_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_initiatives_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__initiatives_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_articles_category" AS ENUM('mission-updates', 'event-announcements', 'media-coverage', 'education', 'social-initiatives', 'agriculture-and-farmers', 'press-releases');
  CREATE TYPE "public"."enum_articles_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__articles_v_version_category" AS ENUM('mission-updates', 'event-announcements', 'media-coverage', 'education', 'social-initiatives', 'agriculture-and-farmers', 'press-releases');
  CREATE TYPE "public"."enum__articles_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_district_roadmap_status" AS ENUM('proposed', 'confirmed', 'registration-open', 'completed', 'postponed', 'cancelled');
  CREATE TYPE "public"."enum_partners_relationship" AS ENUM('presenter', 'supporting-organisation', 'media-partner', 'sponsor', 'collaborator', 'digital-platform');
  CREATE TYPE "public"."enum_partners_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__partners_v_version_relationship" AS ENUM('presenter', 'supporting-organisation', 'media-partner', 'sponsor', 'collaborator', 'digital-platform');
  CREATE TYPE "public"."enum__partners_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_partnership_enquiries_status" AS ENUM('new', 'in-review', 'closed');
  CREATE TYPE "public"."enum_volunteer_applications_status" AS ENUM('new', 'in-review', 'closed');
  CREATE TYPE "public"."enum_donations_status" AS ENUM('pending', 'confirmed', 'needs-review');
  CREATE TYPE "public"."enum_homepage_sections_sections_section" AS ENUM('introduction', 'focus', 'conclave', 'upcoming', 'archive', 'gallery', 'impact', 'platforms', 'news', 'support');
  CREATE TABLE "events_speaker_contributions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"speaker_id" integer,
  	"designation" varchar,
  	"contribution" jsonb
  );
  
  CREATE TABLE "events_coverage" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "events_updates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"date" timestamp(3) with time zone,
  	"summary" varchar
  );
  
  CREATE TABLE "_events_v_version_speaker_contributions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"speaker_id" integer,
  	"designation" varchar,
  	"contribution" jsonb,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_events_v_version_coverage" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_events_v_version_updates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"date" timestamp(3) with time zone,
  	"summary" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "activities_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"photo_id" integer,
  	"caption" varchar,
  	"alt" varchar,
  	"credit" varchar,
  	"featured" boolean DEFAULT false
  );
  
  CREATE TABLE "activities_videos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "activities" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"summary" varchar,
  	"featured_image_id" integer,
  	"body" jsonb,
  	"bengali_title" varchar,
  	"bengali_body" jsonb,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"display_order" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_activities_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "activities_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"events_id" integer,
  	"articles_id" integer
  );
  
  CREATE TABLE "_activities_v_version_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"photo_id" integer,
  	"caption" varchar,
  	"alt" varchar,
  	"credit" varchar,
  	"featured" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_activities_v_version_videos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_activities_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_summary" varchar,
  	"version_featured_image_id" integer,
  	"version_body" jsonb,
  	"version_bengali_title" varchar,
  	"version_bengali_body" jsonb,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_seo_image_id" integer,
  	"version_display_order" numeric,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__activities_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_activities_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"events_id" integer,
  	"articles_id" integer
  );
  
  CREATE TABLE "initiatives_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"photo_id" integer,
  	"caption" varchar,
  	"alt" varchar,
  	"credit" varchar,
  	"featured" boolean DEFAULT false
  );
  
  CREATE TABLE "initiatives_videos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "initiatives" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"summary" varchar,
  	"featured_image_id" integer,
  	"body" jsonb,
  	"bengali_title" varchar,
  	"bengali_body" jsonb,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"message" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_initiatives_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "initiatives_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"events_id" integer,
  	"partners_id" integer
  );
  
  CREATE TABLE "_initiatives_v_version_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"photo_id" integer,
  	"caption" varchar,
  	"alt" varchar,
  	"credit" varchar,
  	"featured" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_initiatives_v_version_videos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_initiatives_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_summary" varchar,
  	"version_featured_image_id" integer,
  	"version_body" jsonb,
  	"version_bengali_title" varchar,
  	"version_bengali_body" jsonb,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_seo_image_id" integer,
  	"version_message" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__initiatives_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_initiatives_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"events_id" integer,
  	"partners_id" integer
  );
  
  CREATE TABLE "articles_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"photo_id" integer,
  	"caption" varchar,
  	"alt" varchar,
  	"credit" varchar,
  	"featured" boolean DEFAULT false
  );
  
  CREATE TABLE "articles_videos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "articles" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"summary" varchar,
  	"featured_image_id" integer,
  	"body" jsonb,
  	"bengali_title" varchar,
  	"bengali_body" jsonb,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"author" varchar,
  	"publication_date" timestamp(3) with time zone,
  	"category" "enum_articles_category" DEFAULT 'mission-updates',
  	"related_activity_id" integer,
  	"related_event_id" integer,
  	"external_source" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_articles_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_articles_v_version_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"photo_id" integer,
  	"caption" varchar,
  	"alt" varchar,
  	"credit" varchar,
  	"featured" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_articles_v_version_videos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_articles_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_summary" varchar,
  	"version_featured_image_id" integer,
  	"version_body" jsonb,
  	"version_bengali_title" varchar,
  	"version_bengali_body" jsonb,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_seo_image_id" integer,
  	"version_author" varchar,
  	"version_publication_date" timestamp(3) with time zone,
  	"version_category" "enum__articles_v_version_category" DEFAULT 'mission-updates',
  	"version_related_activity_id" integer,
  	"version_related_event_id" integer,
  	"version_external_source" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__articles_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "district_roadmap" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"district" varchar NOT NULL,
  	"proposed_venue" varchar,
  	"location_description" varchar,
  	"featured_image_id" integer,
  	"confirmed_date" timestamp(3) with time zone,
  	"status" "enum_district_roadmap_status" DEFAULT 'proposed' NOT NULL,
  	"related_event_id" integer,
  	"display_order" numeric NOT NULL,
  	"publicly_visible" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "partners_social_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "partners" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"logo_id" integer,
  	"description" varchar,
  	"website" varchar,
  	"relationship" "enum_partners_relationship" DEFAULT 'digital-platform',
  	"related_initiative_id" integer,
  	"related_event_id" integer,
  	"display_order" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_partners_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_partners_v_version_social_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_partners_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar,
  	"version_logo_id" integer,
  	"version_description" varchar,
  	"version_website" varchar,
  	"version_relationship" "enum__partners_v_version_relationship" DEFAULT 'digital-platform',
  	"version_related_initiative_id" integer,
  	"version_related_event_id" integer,
  	"version_display_order" numeric,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__partners_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "sponsorship_categories_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"benefit" varchar NOT NULL
  );
  
  CREATE TABLE "sponsorship_categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"description" varchar,
  	"display_order" numeric NOT NULL,
  	"publicly_visible" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "impact_statistics" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"value" varchar NOT NULL,
  	"unit" varchar,
  	"source" varchar,
  	"measured_at" timestamp(3) with time zone,
  	"verified" boolean DEFAULT false,
  	"publicly_visible" boolean DEFAULT false,
  	"display_order" numeric NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "partnership_enquiries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"organisation" varchar NOT NULL,
  	"contact" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar NOT NULL,
  	"category_id" integer,
  	"district" varchar,
  	"message" varchar,
  	"status" "enum_partnership_enquiries_status" DEFAULT 'new' NOT NULL,
  	"notified_at" timestamp(3) with time zone,
  	"notification_attempt_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "volunteer_applications" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar,
  	"interests" jsonb NOT NULL,
  	"message" varchar,
  	"status" "enum_volunteer_applications_status" DEFAULT 'new' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "donations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"reference" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar,
  	"purpose" varchar,
  	"anonymous" boolean DEFAULT false,
  	"amount_paise" numeric NOT NULL,
  	"status" "enum_donations_status" DEFAULT 'pending' NOT NULL,
  	"order_id" varchar,
  	"payment_id" varchar,
  	"request_key" varchar NOT NULL,
  	"request_fingerprint" varchar NOT NULL,
  	"access_token" varchar NOT NULL,
  	"order_attempt_at" timestamp(3) with time zone,
  	"captured_at" timestamp(3) with time zone,
  	"email_sent_at" timestamp(3) with time zone,
  	"email_attempt_at" timestamp(3) with time zone,
  	"captured_amount_paise" numeric,
  	"captured_currency" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "homepage_sections_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"section" "enum_homepage_sections_sections_section" DEFAULT 'introduction' NOT NULL,
  	"heading" varchar,
  	"description" varchar,
  	"hidden" boolean DEFAULT false
  );
  
  CREATE TABLE "homepage_sections_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"photo_id" integer NOT NULL,
  	"caption" varchar,
  	"alt" varchar,
  	"credit" varchar,
  	"featured" boolean DEFAULT false
  );
  
  CREATE TABLE "homepage_sections_videos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "homepage_sections" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"support_label" varchar,
  	"support_href" varchar,
  	"featured_initiative_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "homepage_sections_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"activities_id" integer,
  	"events_id" integer,
  	"articles_id" integer
  );
  
  CREATE TABLE "donation_settings_preset_amounts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"rupees" numeric NOT NULL
  );
  
  CREATE TABLE "donation_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"bank_verified" boolean DEFAULT false,
  	"account_name" varchar,
  	"account_number" varchar,
  	"account_type" varchar,
  	"ifsc" varchar,
  	"branch" varchar,
  	"branch_address" varchar,
  	"upi_verified" boolean DEFAULT false,
  	"upi_id" varchar,
  	"upi_payee" varchar,
  	"online_approved" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "events_gallery" ADD COLUMN "credit" varchar;
  ALTER TABLE "events" ADD COLUMN "initiative_id" integer;
  ALTER TABLE "events_rels" ADD COLUMN "partners_id" integer;
  ALTER TABLE "_events_v_version_gallery" ADD COLUMN "credit" varchar;
  ALTER TABLE "_events_v" ADD COLUMN "version_initiative_id" integer;
  ALTER TABLE "_events_v_rels" ADD COLUMN "partners_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "activities_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "initiatives_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "articles_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "district_roadmap_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "partners_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "sponsorship_categories_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "impact_statistics_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "partnership_enquiries_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "volunteer_applications_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "donations_id" integer;
  ALTER TABLE "events_speaker_contributions" ADD CONSTRAINT "events_speaker_contributions_speaker_id_speakers_id_fk" FOREIGN KEY ("speaker_id") REFERENCES "public"."speakers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_speaker_contributions" ADD CONSTRAINT "events_speaker_contributions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_coverage" ADD CONSTRAINT "events_coverage_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_updates" ADD CONSTRAINT "events_updates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_version_speaker_contributions" ADD CONSTRAINT "_events_v_version_speaker_contributions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_version_speaker_contributions" ADD CONSTRAINT "_events_v_version_speaker_contributions_speaker_id__e8a516d8_fk" FOREIGN KEY ("speaker_id") REFERENCES "public"."speakers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v_version_coverage" ADD CONSTRAINT "_events_v_version_coverage_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_version_updates" ADD CONSTRAINT "_events_v_version_updates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "activities_gallery" ADD CONSTRAINT "activities_gallery_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "activities_gallery" ADD CONSTRAINT "activities_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."activities"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "activities_videos" ADD CONSTRAINT "activities_videos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."activities"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "activities" ADD CONSTRAINT "activities_featured_image_id_media_id_fk" FOREIGN KEY ("featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "activities" ADD CONSTRAINT "activities_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "activities_rels" ADD CONSTRAINT "activities_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."activities"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "activities_rels" ADD CONSTRAINT "activities_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "activities_rels" ADD CONSTRAINT "activities_rels_articles_fk" FOREIGN KEY ("articles_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_activities_v_version_gallery" ADD CONSTRAINT "_activities_v_version_gallery_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_activities_v_version_gallery" ADD CONSTRAINT "_activities_v_version_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_activities_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_activities_v_version_videos" ADD CONSTRAINT "_activities_v_version_videos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_activities_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_activities_v" ADD CONSTRAINT "_activities_v_parent_id_activities_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."activities"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_activities_v" ADD CONSTRAINT "_activities_v_version_featured_image_id_media_id_fk" FOREIGN KEY ("version_featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_activities_v" ADD CONSTRAINT "_activities_v_version_seo_image_id_media_id_fk" FOREIGN KEY ("version_seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_activities_v_rels" ADD CONSTRAINT "_activities_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_activities_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_activities_v_rels" ADD CONSTRAINT "_activities_v_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_activities_v_rels" ADD CONSTRAINT "_activities_v_rels_articles_fk" FOREIGN KEY ("articles_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "initiatives_gallery" ADD CONSTRAINT "initiatives_gallery_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "initiatives_gallery" ADD CONSTRAINT "initiatives_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."initiatives"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "initiatives_videos" ADD CONSTRAINT "initiatives_videos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."initiatives"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "initiatives" ADD CONSTRAINT "initiatives_featured_image_id_media_id_fk" FOREIGN KEY ("featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "initiatives" ADD CONSTRAINT "initiatives_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "initiatives_rels" ADD CONSTRAINT "initiatives_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."initiatives"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "initiatives_rels" ADD CONSTRAINT "initiatives_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "initiatives_rels" ADD CONSTRAINT "initiatives_rels_partners_fk" FOREIGN KEY ("partners_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_initiatives_v_version_gallery" ADD CONSTRAINT "_initiatives_v_version_gallery_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_initiatives_v_version_gallery" ADD CONSTRAINT "_initiatives_v_version_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_initiatives_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_initiatives_v_version_videos" ADD CONSTRAINT "_initiatives_v_version_videos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_initiatives_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_initiatives_v" ADD CONSTRAINT "_initiatives_v_parent_id_initiatives_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."initiatives"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_initiatives_v" ADD CONSTRAINT "_initiatives_v_version_featured_image_id_media_id_fk" FOREIGN KEY ("version_featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_initiatives_v" ADD CONSTRAINT "_initiatives_v_version_seo_image_id_media_id_fk" FOREIGN KEY ("version_seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_initiatives_v_rels" ADD CONSTRAINT "_initiatives_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_initiatives_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_initiatives_v_rels" ADD CONSTRAINT "_initiatives_v_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_initiatives_v_rels" ADD CONSTRAINT "_initiatives_v_rels_partners_fk" FOREIGN KEY ("partners_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "articles_gallery" ADD CONSTRAINT "articles_gallery_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "articles_gallery" ADD CONSTRAINT "articles_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "articles_videos" ADD CONSTRAINT "articles_videos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "articles" ADD CONSTRAINT "articles_featured_image_id_media_id_fk" FOREIGN KEY ("featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "articles" ADD CONSTRAINT "articles_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "articles" ADD CONSTRAINT "articles_related_activity_id_activities_id_fk" FOREIGN KEY ("related_activity_id") REFERENCES "public"."activities"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "articles" ADD CONSTRAINT "articles_related_event_id_events_id_fk" FOREIGN KEY ("related_event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v_version_gallery" ADD CONSTRAINT "_articles_v_version_gallery_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v_version_gallery" ADD CONSTRAINT "_articles_v_version_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_articles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_articles_v_version_videos" ADD CONSTRAINT "_articles_v_version_videos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_articles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_articles_v" ADD CONSTRAINT "_articles_v_parent_id_articles_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."articles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v" ADD CONSTRAINT "_articles_v_version_featured_image_id_media_id_fk" FOREIGN KEY ("version_featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v" ADD CONSTRAINT "_articles_v_version_seo_image_id_media_id_fk" FOREIGN KEY ("version_seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v" ADD CONSTRAINT "_articles_v_version_related_activity_id_activities_id_fk" FOREIGN KEY ("version_related_activity_id") REFERENCES "public"."activities"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v" ADD CONSTRAINT "_articles_v_version_related_event_id_events_id_fk" FOREIGN KEY ("version_related_event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "district_roadmap" ADD CONSTRAINT "district_roadmap_featured_image_id_media_id_fk" FOREIGN KEY ("featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "district_roadmap" ADD CONSTRAINT "district_roadmap_related_event_id_events_id_fk" FOREIGN KEY ("related_event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "partners_social_links" ADD CONSTRAINT "partners_social_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "partners" ADD CONSTRAINT "partners_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "partners" ADD CONSTRAINT "partners_related_initiative_id_initiatives_id_fk" FOREIGN KEY ("related_initiative_id") REFERENCES "public"."initiatives"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "partners" ADD CONSTRAINT "partners_related_event_id_events_id_fk" FOREIGN KEY ("related_event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_partners_v_version_social_links" ADD CONSTRAINT "_partners_v_version_social_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_partners_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_partners_v" ADD CONSTRAINT "_partners_v_parent_id_partners_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."partners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_partners_v" ADD CONSTRAINT "_partners_v_version_logo_id_media_id_fk" FOREIGN KEY ("version_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_partners_v" ADD CONSTRAINT "_partners_v_version_related_initiative_id_initiatives_id_fk" FOREIGN KEY ("version_related_initiative_id") REFERENCES "public"."initiatives"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_partners_v" ADD CONSTRAINT "_partners_v_version_related_event_id_events_id_fk" FOREIGN KEY ("version_related_event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "sponsorship_categories_benefits" ADD CONSTRAINT "sponsorship_categories_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sponsorship_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "partnership_enquiries" ADD CONSTRAINT "partnership_enquiries_category_id_sponsorship_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."sponsorship_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_sections_sections" ADD CONSTRAINT "homepage_sections_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_sections_gallery" ADD CONSTRAINT "homepage_sections_gallery_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_sections_gallery" ADD CONSTRAINT "homepage_sections_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_sections_videos" ADD CONSTRAINT "homepage_sections_videos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_sections" ADD CONSTRAINT "homepage_sections_featured_initiative_id_initiatives_id_fk" FOREIGN KEY ("featured_initiative_id") REFERENCES "public"."initiatives"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_sections_rels" ADD CONSTRAINT "homepage_sections_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."homepage_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_sections_rels" ADD CONSTRAINT "homepage_sections_rels_activities_fk" FOREIGN KEY ("activities_id") REFERENCES "public"."activities"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_sections_rels" ADD CONSTRAINT "homepage_sections_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_sections_rels" ADD CONSTRAINT "homepage_sections_rels_articles_fk" FOREIGN KEY ("articles_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "donation_settings_preset_amounts" ADD CONSTRAINT "donation_settings_preset_amounts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."donation_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "events_speaker_contributions_order_idx" ON "events_speaker_contributions" USING btree ("_order");
  CREATE INDEX "events_speaker_contributions_parent_id_idx" ON "events_speaker_contributions" USING btree ("_parent_id");
  CREATE INDEX "events_speaker_contributions_speaker_idx" ON "events_speaker_contributions" USING btree ("speaker_id");
  CREATE INDEX "events_coverage_order_idx" ON "events_coverage" USING btree ("_order");
  CREATE INDEX "events_coverage_parent_id_idx" ON "events_coverage" USING btree ("_parent_id");
  CREATE INDEX "events_updates_order_idx" ON "events_updates" USING btree ("_order");
  CREATE INDEX "events_updates_parent_id_idx" ON "events_updates" USING btree ("_parent_id");
  CREATE INDEX "_events_v_version_speaker_contributions_order_idx" ON "_events_v_version_speaker_contributions" USING btree ("_order");
  CREATE INDEX "_events_v_version_speaker_contributions_parent_id_idx" ON "_events_v_version_speaker_contributions" USING btree ("_parent_id");
  CREATE INDEX "_events_v_version_speaker_contributions_speaker_idx" ON "_events_v_version_speaker_contributions" USING btree ("speaker_id");
  CREATE INDEX "_events_v_version_coverage_order_idx" ON "_events_v_version_coverage" USING btree ("_order");
  CREATE INDEX "_events_v_version_coverage_parent_id_idx" ON "_events_v_version_coverage" USING btree ("_parent_id");
  CREATE INDEX "_events_v_version_updates_order_idx" ON "_events_v_version_updates" USING btree ("_order");
  CREATE INDEX "_events_v_version_updates_parent_id_idx" ON "_events_v_version_updates" USING btree ("_parent_id");
  CREATE INDEX "activities_gallery_order_idx" ON "activities_gallery" USING btree ("_order");
  CREATE INDEX "activities_gallery_parent_id_idx" ON "activities_gallery" USING btree ("_parent_id");
  CREATE INDEX "activities_gallery_photo_idx" ON "activities_gallery" USING btree ("photo_id");
  CREATE INDEX "activities_videos_order_idx" ON "activities_videos" USING btree ("_order");
  CREATE INDEX "activities_videos_parent_id_idx" ON "activities_videos" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "activities_slug_idx" ON "activities" USING btree ("slug");
  CREATE INDEX "activities_featured_image_idx" ON "activities" USING btree ("featured_image_id");
  CREATE INDEX "activities_seo_seo_image_idx" ON "activities" USING btree ("seo_image_id");
  CREATE INDEX "activities_updated_at_idx" ON "activities" USING btree ("updated_at");
  CREATE INDEX "activities_created_at_idx" ON "activities" USING btree ("created_at");
  CREATE INDEX "activities__status_idx" ON "activities" USING btree ("_status");
  CREATE INDEX "activities_rels_order_idx" ON "activities_rels" USING btree ("order");
  CREATE INDEX "activities_rels_parent_idx" ON "activities_rels" USING btree ("parent_id");
  CREATE INDEX "activities_rels_path_idx" ON "activities_rels" USING btree ("path");
  CREATE INDEX "activities_rels_events_id_idx" ON "activities_rels" USING btree ("events_id");
  CREATE INDEX "activities_rels_articles_id_idx" ON "activities_rels" USING btree ("articles_id");
  CREATE INDEX "_activities_v_version_gallery_order_idx" ON "_activities_v_version_gallery" USING btree ("_order");
  CREATE INDEX "_activities_v_version_gallery_parent_id_idx" ON "_activities_v_version_gallery" USING btree ("_parent_id");
  CREATE INDEX "_activities_v_version_gallery_photo_idx" ON "_activities_v_version_gallery" USING btree ("photo_id");
  CREATE INDEX "_activities_v_version_videos_order_idx" ON "_activities_v_version_videos" USING btree ("_order");
  CREATE INDEX "_activities_v_version_videos_parent_id_idx" ON "_activities_v_version_videos" USING btree ("_parent_id");
  CREATE INDEX "_activities_v_parent_idx" ON "_activities_v" USING btree ("parent_id");
  CREATE INDEX "_activities_v_version_version_slug_idx" ON "_activities_v" USING btree ("version_slug");
  CREATE INDEX "_activities_v_version_version_featured_image_idx" ON "_activities_v" USING btree ("version_featured_image_id");
  CREATE INDEX "_activities_v_version_seo_version_seo_image_idx" ON "_activities_v" USING btree ("version_seo_image_id");
  CREATE INDEX "_activities_v_version_version_updated_at_idx" ON "_activities_v" USING btree ("version_updated_at");
  CREATE INDEX "_activities_v_version_version_created_at_idx" ON "_activities_v" USING btree ("version_created_at");
  CREATE INDEX "_activities_v_version_version__status_idx" ON "_activities_v" USING btree ("version__status");
  CREATE INDEX "_activities_v_created_at_idx" ON "_activities_v" USING btree ("created_at");
  CREATE INDEX "_activities_v_updated_at_idx" ON "_activities_v" USING btree ("updated_at");
  CREATE INDEX "_activities_v_latest_idx" ON "_activities_v" USING btree ("latest");
  CREATE INDEX "_activities_v_rels_order_idx" ON "_activities_v_rels" USING btree ("order");
  CREATE INDEX "_activities_v_rels_parent_idx" ON "_activities_v_rels" USING btree ("parent_id");
  CREATE INDEX "_activities_v_rels_path_idx" ON "_activities_v_rels" USING btree ("path");
  CREATE INDEX "_activities_v_rels_events_id_idx" ON "_activities_v_rels" USING btree ("events_id");
  CREATE INDEX "_activities_v_rels_articles_id_idx" ON "_activities_v_rels" USING btree ("articles_id");
  CREATE INDEX "initiatives_gallery_order_idx" ON "initiatives_gallery" USING btree ("_order");
  CREATE INDEX "initiatives_gallery_parent_id_idx" ON "initiatives_gallery" USING btree ("_parent_id");
  CREATE INDEX "initiatives_gallery_photo_idx" ON "initiatives_gallery" USING btree ("photo_id");
  CREATE INDEX "initiatives_videos_order_idx" ON "initiatives_videos" USING btree ("_order");
  CREATE INDEX "initiatives_videos_parent_id_idx" ON "initiatives_videos" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "initiatives_slug_idx" ON "initiatives" USING btree ("slug");
  CREATE INDEX "initiatives_featured_image_idx" ON "initiatives" USING btree ("featured_image_id");
  CREATE INDEX "initiatives_seo_seo_image_idx" ON "initiatives" USING btree ("seo_image_id");
  CREATE INDEX "initiatives_updated_at_idx" ON "initiatives" USING btree ("updated_at");
  CREATE INDEX "initiatives_created_at_idx" ON "initiatives" USING btree ("created_at");
  CREATE INDEX "initiatives__status_idx" ON "initiatives" USING btree ("_status");
  CREATE INDEX "initiatives_rels_order_idx" ON "initiatives_rels" USING btree ("order");
  CREATE INDEX "initiatives_rels_parent_idx" ON "initiatives_rels" USING btree ("parent_id");
  CREATE INDEX "initiatives_rels_path_idx" ON "initiatives_rels" USING btree ("path");
  CREATE INDEX "initiatives_rels_events_id_idx" ON "initiatives_rels" USING btree ("events_id");
  CREATE INDEX "initiatives_rels_partners_id_idx" ON "initiatives_rels" USING btree ("partners_id");
  CREATE INDEX "_initiatives_v_version_gallery_order_idx" ON "_initiatives_v_version_gallery" USING btree ("_order");
  CREATE INDEX "_initiatives_v_version_gallery_parent_id_idx" ON "_initiatives_v_version_gallery" USING btree ("_parent_id");
  CREATE INDEX "_initiatives_v_version_gallery_photo_idx" ON "_initiatives_v_version_gallery" USING btree ("photo_id");
  CREATE INDEX "_initiatives_v_version_videos_order_idx" ON "_initiatives_v_version_videos" USING btree ("_order");
  CREATE INDEX "_initiatives_v_version_videos_parent_id_idx" ON "_initiatives_v_version_videos" USING btree ("_parent_id");
  CREATE INDEX "_initiatives_v_parent_idx" ON "_initiatives_v" USING btree ("parent_id");
  CREATE INDEX "_initiatives_v_version_version_slug_idx" ON "_initiatives_v" USING btree ("version_slug");
  CREATE INDEX "_initiatives_v_version_version_featured_image_idx" ON "_initiatives_v" USING btree ("version_featured_image_id");
  CREATE INDEX "_initiatives_v_version_seo_version_seo_image_idx" ON "_initiatives_v" USING btree ("version_seo_image_id");
  CREATE INDEX "_initiatives_v_version_version_updated_at_idx" ON "_initiatives_v" USING btree ("version_updated_at");
  CREATE INDEX "_initiatives_v_version_version_created_at_idx" ON "_initiatives_v" USING btree ("version_created_at");
  CREATE INDEX "_initiatives_v_version_version__status_idx" ON "_initiatives_v" USING btree ("version__status");
  CREATE INDEX "_initiatives_v_created_at_idx" ON "_initiatives_v" USING btree ("created_at");
  CREATE INDEX "_initiatives_v_updated_at_idx" ON "_initiatives_v" USING btree ("updated_at");
  CREATE INDEX "_initiatives_v_latest_idx" ON "_initiatives_v" USING btree ("latest");
  CREATE INDEX "_initiatives_v_rels_order_idx" ON "_initiatives_v_rels" USING btree ("order");
  CREATE INDEX "_initiatives_v_rels_parent_idx" ON "_initiatives_v_rels" USING btree ("parent_id");
  CREATE INDEX "_initiatives_v_rels_path_idx" ON "_initiatives_v_rels" USING btree ("path");
  CREATE INDEX "_initiatives_v_rels_events_id_idx" ON "_initiatives_v_rels" USING btree ("events_id");
  CREATE INDEX "_initiatives_v_rels_partners_id_idx" ON "_initiatives_v_rels" USING btree ("partners_id");
  CREATE INDEX "articles_gallery_order_idx" ON "articles_gallery" USING btree ("_order");
  CREATE INDEX "articles_gallery_parent_id_idx" ON "articles_gallery" USING btree ("_parent_id");
  CREATE INDEX "articles_gallery_photo_idx" ON "articles_gallery" USING btree ("photo_id");
  CREATE INDEX "articles_videos_order_idx" ON "articles_videos" USING btree ("_order");
  CREATE INDEX "articles_videos_parent_id_idx" ON "articles_videos" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "articles_slug_idx" ON "articles" USING btree ("slug");
  CREATE INDEX "articles_featured_image_idx" ON "articles" USING btree ("featured_image_id");
  CREATE INDEX "articles_seo_seo_image_idx" ON "articles" USING btree ("seo_image_id");
  CREATE INDEX "articles_related_activity_idx" ON "articles" USING btree ("related_activity_id");
  CREATE INDEX "articles_related_event_idx" ON "articles" USING btree ("related_event_id");
  CREATE INDEX "articles_updated_at_idx" ON "articles" USING btree ("updated_at");
  CREATE INDEX "articles_created_at_idx" ON "articles" USING btree ("created_at");
  CREATE INDEX "articles__status_idx" ON "articles" USING btree ("_status");
  CREATE INDEX "_articles_v_version_gallery_order_idx" ON "_articles_v_version_gallery" USING btree ("_order");
  CREATE INDEX "_articles_v_version_gallery_parent_id_idx" ON "_articles_v_version_gallery" USING btree ("_parent_id");
  CREATE INDEX "_articles_v_version_gallery_photo_idx" ON "_articles_v_version_gallery" USING btree ("photo_id");
  CREATE INDEX "_articles_v_version_videos_order_idx" ON "_articles_v_version_videos" USING btree ("_order");
  CREATE INDEX "_articles_v_version_videos_parent_id_idx" ON "_articles_v_version_videos" USING btree ("_parent_id");
  CREATE INDEX "_articles_v_parent_idx" ON "_articles_v" USING btree ("parent_id");
  CREATE INDEX "_articles_v_version_version_slug_idx" ON "_articles_v" USING btree ("version_slug");
  CREATE INDEX "_articles_v_version_version_featured_image_idx" ON "_articles_v" USING btree ("version_featured_image_id");
  CREATE INDEX "_articles_v_version_seo_version_seo_image_idx" ON "_articles_v" USING btree ("version_seo_image_id");
  CREATE INDEX "_articles_v_version_version_related_activity_idx" ON "_articles_v" USING btree ("version_related_activity_id");
  CREATE INDEX "_articles_v_version_version_related_event_idx" ON "_articles_v" USING btree ("version_related_event_id");
  CREATE INDEX "_articles_v_version_version_updated_at_idx" ON "_articles_v" USING btree ("version_updated_at");
  CREATE INDEX "_articles_v_version_version_created_at_idx" ON "_articles_v" USING btree ("version_created_at");
  CREATE INDEX "_articles_v_version_version__status_idx" ON "_articles_v" USING btree ("version__status");
  CREATE INDEX "_articles_v_created_at_idx" ON "_articles_v" USING btree ("created_at");
  CREATE INDEX "_articles_v_updated_at_idx" ON "_articles_v" USING btree ("updated_at");
  CREATE INDEX "_articles_v_latest_idx" ON "_articles_v" USING btree ("latest");
  CREATE INDEX "district_roadmap_featured_image_idx" ON "district_roadmap" USING btree ("featured_image_id");
  CREATE INDEX "district_roadmap_related_event_idx" ON "district_roadmap" USING btree ("related_event_id");
  CREATE INDEX "district_roadmap_updated_at_idx" ON "district_roadmap" USING btree ("updated_at");
  CREATE INDEX "district_roadmap_created_at_idx" ON "district_roadmap" USING btree ("created_at");
  CREATE INDEX "partners_social_links_order_idx" ON "partners_social_links" USING btree ("_order");
  CREATE INDEX "partners_social_links_parent_id_idx" ON "partners_social_links" USING btree ("_parent_id");
  CREATE INDEX "partners_logo_idx" ON "partners" USING btree ("logo_id");
  CREATE INDEX "partners_related_initiative_idx" ON "partners" USING btree ("related_initiative_id");
  CREATE INDEX "partners_related_event_idx" ON "partners" USING btree ("related_event_id");
  CREATE INDEX "partners_updated_at_idx" ON "partners" USING btree ("updated_at");
  CREATE INDEX "partners_created_at_idx" ON "partners" USING btree ("created_at");
  CREATE INDEX "partners__status_idx" ON "partners" USING btree ("_status");
  CREATE INDEX "_partners_v_version_social_links_order_idx" ON "_partners_v_version_social_links" USING btree ("_order");
  CREATE INDEX "_partners_v_version_social_links_parent_id_idx" ON "_partners_v_version_social_links" USING btree ("_parent_id");
  CREATE INDEX "_partners_v_parent_idx" ON "_partners_v" USING btree ("parent_id");
  CREATE INDEX "_partners_v_version_version_logo_idx" ON "_partners_v" USING btree ("version_logo_id");
  CREATE INDEX "_partners_v_version_version_related_initiative_idx" ON "_partners_v" USING btree ("version_related_initiative_id");
  CREATE INDEX "_partners_v_version_version_related_event_idx" ON "_partners_v" USING btree ("version_related_event_id");
  CREATE INDEX "_partners_v_version_version_updated_at_idx" ON "_partners_v" USING btree ("version_updated_at");
  CREATE INDEX "_partners_v_version_version_created_at_idx" ON "_partners_v" USING btree ("version_created_at");
  CREATE INDEX "_partners_v_version_version__status_idx" ON "_partners_v" USING btree ("version__status");
  CREATE INDEX "_partners_v_created_at_idx" ON "_partners_v" USING btree ("created_at");
  CREATE INDEX "_partners_v_updated_at_idx" ON "_partners_v" USING btree ("updated_at");
  CREATE INDEX "_partners_v_latest_idx" ON "_partners_v" USING btree ("latest");
  CREATE INDEX "sponsorship_categories_benefits_order_idx" ON "sponsorship_categories_benefits" USING btree ("_order");
  CREATE INDEX "sponsorship_categories_benefits_parent_id_idx" ON "sponsorship_categories_benefits" USING btree ("_parent_id");
  CREATE INDEX "sponsorship_categories_updated_at_idx" ON "sponsorship_categories" USING btree ("updated_at");
  CREATE INDEX "sponsorship_categories_created_at_idx" ON "sponsorship_categories" USING btree ("created_at");
  CREATE INDEX "impact_statistics_updated_at_idx" ON "impact_statistics" USING btree ("updated_at");
  CREATE INDEX "impact_statistics_created_at_idx" ON "impact_statistics" USING btree ("created_at");
  CREATE INDEX "partnership_enquiries_category_idx" ON "partnership_enquiries" USING btree ("category_id");
  CREATE INDEX "partnership_enquiries_updated_at_idx" ON "partnership_enquiries" USING btree ("updated_at");
  CREATE INDEX "partnership_enquiries_created_at_idx" ON "partnership_enquiries" USING btree ("created_at");
  CREATE INDEX "volunteer_applications_updated_at_idx" ON "volunteer_applications" USING btree ("updated_at");
  CREATE INDEX "volunteer_applications_created_at_idx" ON "volunteer_applications" USING btree ("created_at");
  CREATE UNIQUE INDEX "donations_reference_idx" ON "donations" USING btree ("reference");
  CREATE UNIQUE INDEX "donations_order_id_idx" ON "donations" USING btree ("order_id");
  CREATE UNIQUE INDEX "donations_payment_id_idx" ON "donations" USING btree ("payment_id");
  CREATE UNIQUE INDEX "donations_request_key_idx" ON "donations" USING btree ("request_key");
  CREATE INDEX "donations_updated_at_idx" ON "donations" USING btree ("updated_at");
  CREATE INDEX "donations_created_at_idx" ON "donations" USING btree ("created_at");
  CREATE INDEX "homepage_sections_sections_order_idx" ON "homepage_sections_sections" USING btree ("_order");
  CREATE INDEX "homepage_sections_sections_parent_id_idx" ON "homepage_sections_sections" USING btree ("_parent_id");
  CREATE INDEX "homepage_sections_gallery_order_idx" ON "homepage_sections_gallery" USING btree ("_order");
  CREATE INDEX "homepage_sections_gallery_parent_id_idx" ON "homepage_sections_gallery" USING btree ("_parent_id");
  CREATE INDEX "homepage_sections_gallery_photo_idx" ON "homepage_sections_gallery" USING btree ("photo_id");
  CREATE INDEX "homepage_sections_videos_order_idx" ON "homepage_sections_videos" USING btree ("_order");
  CREATE INDEX "homepage_sections_videos_parent_id_idx" ON "homepage_sections_videos" USING btree ("_parent_id");
  CREATE INDEX "homepage_sections_featured_initiative_idx" ON "homepage_sections" USING btree ("featured_initiative_id");
  CREATE INDEX "homepage_sections_rels_order_idx" ON "homepage_sections_rels" USING btree ("order");
  CREATE INDEX "homepage_sections_rels_parent_idx" ON "homepage_sections_rels" USING btree ("parent_id");
  CREATE INDEX "homepage_sections_rels_path_idx" ON "homepage_sections_rels" USING btree ("path");
  CREATE INDEX "homepage_sections_rels_activities_id_idx" ON "homepage_sections_rels" USING btree ("activities_id");
  CREATE INDEX "homepage_sections_rels_events_id_idx" ON "homepage_sections_rels" USING btree ("events_id");
  CREATE INDEX "homepage_sections_rels_articles_id_idx" ON "homepage_sections_rels" USING btree ("articles_id");
  CREATE INDEX "donation_settings_preset_amounts_order_idx" ON "donation_settings_preset_amounts" USING btree ("_order");
  CREATE INDEX "donation_settings_preset_amounts_parent_id_idx" ON "donation_settings_preset_amounts" USING btree ("_parent_id");
  ALTER TABLE "events" ADD CONSTRAINT "events_initiative_id_initiatives_id_fk" FOREIGN KEY ("initiative_id") REFERENCES "public"."initiatives"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_rels" ADD CONSTRAINT "events_rels_partners_fk" FOREIGN KEY ("partners_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v" ADD CONSTRAINT "_events_v_version_initiative_id_initiatives_id_fk" FOREIGN KEY ("version_initiative_id") REFERENCES "public"."initiatives"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v_rels" ADD CONSTRAINT "_events_v_rels_partners_fk" FOREIGN KEY ("partners_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_activities_fk" FOREIGN KEY ("activities_id") REFERENCES "public"."activities"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_initiatives_fk" FOREIGN KEY ("initiatives_id") REFERENCES "public"."initiatives"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_articles_fk" FOREIGN KEY ("articles_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_district_roadmap_fk" FOREIGN KEY ("district_roadmap_id") REFERENCES "public"."district_roadmap"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_partners_fk" FOREIGN KEY ("partners_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_sponsorship_categories_fk" FOREIGN KEY ("sponsorship_categories_id") REFERENCES "public"."sponsorship_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_impact_statistics_fk" FOREIGN KEY ("impact_statistics_id") REFERENCES "public"."impact_statistics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_partnership_enquiries_fk" FOREIGN KEY ("partnership_enquiries_id") REFERENCES "public"."partnership_enquiries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_volunteer_applications_fk" FOREIGN KEY ("volunteer_applications_id") REFERENCES "public"."volunteer_applications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_donations_fk" FOREIGN KEY ("donations_id") REFERENCES "public"."donations"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "events_initiative_idx" ON "events" USING btree ("initiative_id");
  CREATE INDEX "events_rels_partners_id_idx" ON "events_rels" USING btree ("partners_id");
  CREATE INDEX "_events_v_version_version_initiative_idx" ON "_events_v" USING btree ("version_initiative_id");
  CREATE INDEX "_events_v_rels_partners_id_idx" ON "_events_v_rels" USING btree ("partners_id");
  CREATE INDEX "payload_locked_documents_rels_activities_id_idx" ON "payload_locked_documents_rels" USING btree ("activities_id");
  CREATE INDEX "payload_locked_documents_rels_initiatives_id_idx" ON "payload_locked_documents_rels" USING btree ("initiatives_id");
  CREATE INDEX "payload_locked_documents_rels_articles_id_idx" ON "payload_locked_documents_rels" USING btree ("articles_id");
  CREATE INDEX "payload_locked_documents_rels_district_roadmap_id_idx" ON "payload_locked_documents_rels" USING btree ("district_roadmap_id");
  CREATE INDEX "payload_locked_documents_rels_partners_id_idx" ON "payload_locked_documents_rels" USING btree ("partners_id");
  CREATE INDEX "payload_locked_documents_rels_sponsorship_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("sponsorship_categories_id");
  CREATE INDEX "payload_locked_documents_rels_impact_statistics_id_idx" ON "payload_locked_documents_rels" USING btree ("impact_statistics_id");
  CREATE INDEX "payload_locked_documents_rels_partnership_enquiries_id_idx" ON "payload_locked_documents_rels" USING btree ("partnership_enquiries_id");
  CREATE INDEX "payload_locked_documents_rels_volunteer_applications_id_idx" ON "payload_locked_documents_rels" USING btree ("volunteer_applications_id");
  CREATE INDEX "payload_locked_documents_rels_donations_id_idx" ON "payload_locked_documents_rels" USING btree ("donations_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "events_speaker_contributions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events_coverage" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events_updates" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_events_v_version_speaker_contributions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_events_v_version_coverage" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_events_v_version_updates" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "activities_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "activities_videos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "activities" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "activities_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_activities_v_version_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_activities_v_version_videos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_activities_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_activities_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "initiatives_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "initiatives_videos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "initiatives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "initiatives_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_initiatives_v_version_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_initiatives_v_version_videos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_initiatives_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_initiatives_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "articles_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "articles_videos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "articles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_articles_v_version_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_articles_v_version_videos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_articles_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "district_roadmap" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "partners_social_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "partners" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_partners_v_version_social_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_partners_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sponsorship_categories_benefits" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sponsorship_categories" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "impact_statistics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "partnership_enquiries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "volunteer_applications" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "donations" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_sections_sections" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_sections_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_sections_videos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_sections" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "homepage_sections_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "donation_settings_preset_amounts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "donation_settings" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "events_speaker_contributions" CASCADE;
  DROP TABLE "events_coverage" CASCADE;
  DROP TABLE "events_updates" CASCADE;
  DROP TABLE "_events_v_version_speaker_contributions" CASCADE;
  DROP TABLE "_events_v_version_coverage" CASCADE;
  DROP TABLE "_events_v_version_updates" CASCADE;
  DROP TABLE "activities_gallery" CASCADE;
  DROP TABLE "activities_videos" CASCADE;
  DROP TABLE "activities" CASCADE;
  DROP TABLE "activities_rels" CASCADE;
  DROP TABLE "_activities_v_version_gallery" CASCADE;
  DROP TABLE "_activities_v_version_videos" CASCADE;
  DROP TABLE "_activities_v" CASCADE;
  DROP TABLE "_activities_v_rels" CASCADE;
  DROP TABLE "initiatives_gallery" CASCADE;
  DROP TABLE "initiatives_videos" CASCADE;
  DROP TABLE "initiatives" CASCADE;
  DROP TABLE "initiatives_rels" CASCADE;
  DROP TABLE "_initiatives_v_version_gallery" CASCADE;
  DROP TABLE "_initiatives_v_version_videos" CASCADE;
  DROP TABLE "_initiatives_v" CASCADE;
  DROP TABLE "_initiatives_v_rels" CASCADE;
  DROP TABLE "articles_gallery" CASCADE;
  DROP TABLE "articles_videos" CASCADE;
  DROP TABLE "articles" CASCADE;
  DROP TABLE "_articles_v_version_gallery" CASCADE;
  DROP TABLE "_articles_v_version_videos" CASCADE;
  DROP TABLE "_articles_v" CASCADE;
  DROP TABLE "district_roadmap" CASCADE;
  DROP TABLE "partners_social_links" CASCADE;
  DROP TABLE "partners" CASCADE;
  DROP TABLE "_partners_v_version_social_links" CASCADE;
  DROP TABLE "_partners_v" CASCADE;
  DROP TABLE "sponsorship_categories_benefits" CASCADE;
  DROP TABLE "sponsorship_categories" CASCADE;
  DROP TABLE "impact_statistics" CASCADE;
  DROP TABLE "partnership_enquiries" CASCADE;
  DROP TABLE "volunteer_applications" CASCADE;
  DROP TABLE "donations" CASCADE;
  DROP TABLE "homepage_sections_sections" CASCADE;
  DROP TABLE "homepage_sections_gallery" CASCADE;
  DROP TABLE "homepage_sections_videos" CASCADE;
  DROP TABLE "homepage_sections" CASCADE;
  DROP TABLE "homepage_sections_rels" CASCADE;
  DROP TABLE "donation_settings_preset_amounts" CASCADE;
  DROP TABLE "donation_settings" CASCADE;
  ALTER TABLE "events" DROP CONSTRAINT "events_initiative_id_initiatives_id_fk";
  
  ALTER TABLE "events_rels" DROP CONSTRAINT "events_rels_partners_fk";
  
  ALTER TABLE "_events_v" DROP CONSTRAINT "_events_v_version_initiative_id_initiatives_id_fk";
  
  ALTER TABLE "_events_v_rels" DROP CONSTRAINT "_events_v_rels_partners_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_activities_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_initiatives_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_articles_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_district_roadmap_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_partners_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_sponsorship_categories_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_impact_statistics_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_partnership_enquiries_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_volunteer_applications_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_donations_fk";
  
  DROP INDEX "events_initiative_idx";
  DROP INDEX "events_rels_partners_id_idx";
  DROP INDEX "_events_v_version_version_initiative_idx";
  DROP INDEX "_events_v_rels_partners_id_idx";
  DROP INDEX "payload_locked_documents_rels_activities_id_idx";
  DROP INDEX "payload_locked_documents_rels_initiatives_id_idx";
  DROP INDEX "payload_locked_documents_rels_articles_id_idx";
  DROP INDEX "payload_locked_documents_rels_district_roadmap_id_idx";
  DROP INDEX "payload_locked_documents_rels_partners_id_idx";
  DROP INDEX "payload_locked_documents_rels_sponsorship_categories_id_idx";
  DROP INDEX "payload_locked_documents_rels_impact_statistics_id_idx";
  DROP INDEX "payload_locked_documents_rels_partnership_enquiries_id_idx";
  DROP INDEX "payload_locked_documents_rels_volunteer_applications_id_idx";
  DROP INDEX "payload_locked_documents_rels_donations_id_idx";
  ALTER TABLE "events_gallery" DROP COLUMN "credit";
  ALTER TABLE "events" DROP COLUMN "initiative_id";
  ALTER TABLE "events_rels" DROP COLUMN "partners_id";
  ALTER TABLE "_events_v_version_gallery" DROP COLUMN "credit";
  ALTER TABLE "_events_v" DROP COLUMN "version_initiative_id";
  ALTER TABLE "_events_v_rels" DROP COLUMN "partners_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "activities_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "initiatives_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "articles_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "district_roadmap_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "partners_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "sponsorship_categories_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "impact_statistics_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "partnership_enquiries_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "volunteer_applications_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "donations_id";
  DROP TYPE "public"."enum_activities_status";
  DROP TYPE "public"."enum__activities_v_version_status";
  DROP TYPE "public"."enum_initiatives_status";
  DROP TYPE "public"."enum__initiatives_v_version_status";
  DROP TYPE "public"."enum_articles_category";
  DROP TYPE "public"."enum_articles_status";
  DROP TYPE "public"."enum__articles_v_version_category";
  DROP TYPE "public"."enum__articles_v_version_status";
  DROP TYPE "public"."enum_district_roadmap_status";
  DROP TYPE "public"."enum_partners_relationship";
  DROP TYPE "public"."enum_partners_status";
  DROP TYPE "public"."enum__partners_v_version_relationship";
  DROP TYPE "public"."enum__partners_v_version_status";
  DROP TYPE "public"."enum_partnership_enquiries_status";
  DROP TYPE "public"."enum_volunteer_applications_status";
  DROP TYPE "public"."enum_donations_status";
  DROP TYPE "public"."enum_homepage_sections_sections_section";`)
}
