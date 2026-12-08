import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   -- The schema is normally created once by a database admin; the website's own login may not create schemas.
  DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'fht_cms') THEN
      CREATE SCHEMA "fht_cms";
    END IF;
  END $$;
  CREATE TYPE "fht_cms"."enum_posts_category" AS ENUM('hair-loss', 'hormones', 'hair-care', 'treatments', 'news');
  CREATE TYPE "fht_cms"."enum_posts_status" AS ENUM('draft', 'published');
  CREATE TYPE "fht_cms"."enum__posts_v_version_category" AS ENUM('hair-loss', 'hormones', 'hair-care', 'treatments', 'news');
  CREATE TYPE "fht_cms"."enum__posts_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "fht_cms"."enum_enquiries_status" AS ENUM('new', 'contacted', 'booked', 'closed');
  CREATE TYPE "fht_cms"."enum_users_role" AS ENUM('admin', 'editor', 'frontdesk');
  CREATE TABLE "fht_cms"."treatments_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "fht_cms"."treatments_fits_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar,
  	"image_id" integer,
  	"image_hint" varchar
  );
  
  CREATE TABLE "fht_cms"."treatments_steps_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar,
  	"image_id" integer,
  	"image_hint" varchar
  );
  
  CREATE TABLE "fht_cms"."treatments_aftercare_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "fht_cms"."treatments_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  CREATE TABLE "fht_cms"."treatments" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"pill" varchar DEFAULT 'Free first assessment on WhatsApp',
  	"eyebrow" varchar,
  	"heading" varchar,
  	"accent" varchar,
  	"intro" varchar,
  	"hero_image_id" integer,
  	"hero_image_hint" varchar,
  	"fits_eyebrow" varchar,
  	"fits_heading" varchar,
  	"fits_accent" varchar,
  	"fits_note" varchar,
  	"steps_eyebrow" varchar,
  	"steps_heading" varchar,
  	"steps_accent" varchar,
  	"aftercare_eyebrow" varchar,
  	"aftercare_heading" varchar,
  	"aftercare_accent" varchar,
  	"card_image_id" integer,
  	"card_label" varchar DEFAULT 'Women''s hair assessment',
  	"card_text" varchar,
  	"related_post_id" integer,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fht_cms"."treatments_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"treatments_id" integer
  );
  
  CREATE TABLE "fht_cms"."posts_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar
  );
  
  CREATE TABLE "fht_cms"."posts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"excerpt" varchar,
  	"category" "fht_cms"."enum_posts_category" DEFAULT 'hair-loss',
  	"read_time" varchar DEFAULT '5 min read',
  	"published_at" timestamp(3) with time zone,
  	"cover_id" integer,
  	"cover_hint" varchar,
  	"author_id" integer,
  	"medically_reviewed" boolean DEFAULT true,
  	"content" jsonb,
  	"cta_text" varchar DEFAULT 'Not sure what type of hair loss you have? Send us three photos and our team will give you a free first view.',
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "fht_cms"."enum_posts_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "fht_cms"."_posts_v_version_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "fht_cms"."_posts_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_excerpt" varchar,
  	"version_category" "fht_cms"."enum__posts_v_version_category" DEFAULT 'hair-loss',
  	"version_read_time" varchar DEFAULT '5 min read',
  	"version_published_at" timestamp(3) with time zone,
  	"version_cover_id" integer,
  	"version_cover_hint" varchar,
  	"version_author_id" integer,
  	"version_medically_reviewed" boolean DEFAULT true,
  	"version_content" jsonb,
  	"version_cta_text" varchar DEFAULT 'Not sure what type of hair loss you have? Send us three photos and our team will give you a free first view.',
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "fht_cms"."enum__posts_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "fht_cms"."team" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"role" varchar,
  	"credentials" varchar,
  	"photo_id" integer,
  	"show_on_about" boolean DEFAULT true,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fht_cms"."awards" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"year" varchar,
  	"image_id" integer,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fht_cms"."enquiries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"phone" varchar NOT NULL,
  	"email" varchar,
  	"concern" varchar,
  	"preferred_day" varchar,
  	"preferred_time" varchar,
  	"message" varchar,
  	"consent" boolean DEFAULT false NOT NULL,
  	"status" "fht_cms"."enum_enquiries_status" DEFAULT 'new',
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fht_cms"."media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_large_url" varchar,
  	"sizes_large_width" numeric,
  	"sizes_large_height" numeric,
  	"sizes_large_mime_type" varchar,
  	"sizes_large_filesize" numeric,
  	"sizes_large_filename" varchar
  );
  
  CREATE TABLE "fht_cms"."users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "fht_cms"."users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"role" "fht_cms"."enum_users_role" DEFAULT 'editor' NOT NULL,
  	"active" boolean DEFAULT true,
  	"phone" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "fht_cms"."payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "fht_cms"."payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fht_cms"."payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"treatments_id" integer,
  	"posts_id" integer,
  	"team_id" integer,
  	"awards_id" integer,
  	"enquiries_id" integer,
  	"media_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "fht_cms"."payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fht_cms"."payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "fht_cms"."payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fht_cms"."settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"brand_name" varchar DEFAULT '[Brand name]' NOT NULL,
  	"tagline" varchar DEFAULT 'Female Hair Transplant Malaysia',
  	"site_url" varchar DEFAULT 'https://femalehairtransplantmalaysia.com',
  	"default_share_image_id" integer,
  	"whatsapp_number" varchar,
  	"whatsapp_display" varchar,
  	"whatsapp_message" varchar DEFAULT 'Hi, I would like a free hair assessment.',
  	"phone_number" varchar,
  	"phone_display" varchar,
  	"email" varchar,
  	"reply_time" varchar DEFAULT '24 working hours',
  	"clinic_name" varchar,
  	"address" varchar,
  	"hours" varchar,
  	"parking" varchar,
  	"transport" varchar,
  	"google_maps_url" varchar,
  	"waze_url" varchar,
  	"company_line" varchar,
  	"kkm_licence" varchar,
  	"kkliu_number" varchar,
  	"disclaimer" varchar DEFAULT 'Results vary by individual. Consultation required. This website does not replace medical advice.',
  	"assessment_price" varchar DEFAULT 'RM [—]',
  	"privacy_notice" jsonb,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "fht_cms"."home_trust_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "fht_cms"."home_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "fht_cms"."home_concerns_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar,
  	"image_id" integer,
  	"image_hint" varchar
  );
  
  CREATE TABLE "fht_cms"."home_why_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar,
  	"image_id" integer,
  	"image_hint" varchar
  );
  
  CREATE TABLE "fht_cms"."home_treatments_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar,
  	"tag" varchar,
  	"best_for" varchar,
  	"link_id" integer,
  	"image_id" integer,
  	"image_hint" varchar
  );
  
  CREATE TABLE "fht_cms"."home_doctor_credentials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "fht_cms"."home_process_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar,
  	"image_id" integer,
  	"image_hint" varchar
  );
  
  CREATE TABLE "fht_cms"."home_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  CREATE TABLE "fht_cms"."home" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_eyebrow" varchar,
  	"hero_heading" varchar,
  	"hero_accent" varchar,
  	"hero_intro" varchar,
  	"hero_image_id" integer,
  	"hero_image_hint" varchar,
  	"concerns_eyebrow" varchar,
  	"concerns_heading" varchar,
  	"concerns_accent" varchar,
  	"concerns_intro" varchar,
  	"why_eyebrow" varchar,
  	"why_heading" varchar,
  	"why_accent" varchar,
  	"why_intro" varchar,
  	"treatments_eyebrow" varchar,
  	"treatments_heading" varchar,
  	"treatments_accent" varchar,
  	"doctor_eyebrow" varchar,
  	"doctor_heading" varchar,
  	"doctor_accent" varchar,
  	"doctor_intro" varchar,
  	"doctor_image_id" integer,
  	"doctor_image_hint" varchar,
  	"process_eyebrow" varchar,
  	"process_heading" varchar,
  	"process_accent" varchar,
  	"process_note" varchar,
  	"cost_eyebrow" varchar,
  	"cost_heading" varchar,
  	"cost_accent" varchar,
  	"cost_intro" varchar,
  	"cost_card_label" varchar,
  	"cost_card_text" varchar,
  	"cost_image_id" integer,
  	"cost_image_hint" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "fht_cms"."about_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "fht_cms"."about_story_paragraphs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "fht_cms"."about_founder_credentials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "fht_cms"."about_values_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar,
  	"image_id" integer,
  	"image_hint" varchar
  );
  
  CREATE TABLE "fht_cms"."about" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_eyebrow" varchar,
  	"hero_heading" varchar,
  	"hero_accent" varchar,
  	"hero_intro" varchar,
  	"hero_image_id" integer,
  	"hero_image_hint" varchar,
  	"story_eyebrow" varchar,
  	"story_heading" varchar,
  	"story_accent" varchar,
  	"story_quote" varchar,
  	"story_quote_by" varchar,
  	"story_image_id" integer,
  	"story_image_hint" varchar,
  	"founder_eyebrow" varchar,
  	"founder_heading" varchar,
  	"founder_accent" varchar,
  	"founder_intro" varchar,
  	"founder_image_id" integer,
  	"founder_image_hint" varchar,
  	"team_eyebrow" varchar,
  	"team_heading" varchar,
  	"team_accent" varchar,
  	"values_eyebrow" varchar,
  	"values_heading" varchar,
  	"values_accent" varchar,
  	"awards_eyebrow" varchar,
  	"awards_heading" varchar,
  	"awards_accent" varchar,
  	"cta_eyebrow" varchar,
  	"cta_heading" varchar,
  	"cta_accent" varchar,
  	"cta_intro" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "fht_cms"."contact_booking_concern_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "fht_cms"."contact_booking_good_to_know" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "fht_cms"."contact" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_eyebrow" varchar,
  	"hero_heading" varchar,
  	"hero_accent" varchar,
  	"hero_intro" varchar,
  	"cards_whatsapp_image_id" integer,
  	"cards_call_image_id" integer,
  	"cards_visit_image_id" integer,
  	"visit_eyebrow" varchar,
  	"visit_heading" varchar,
  	"visit_accent" varchar,
  	"visit_image_id" integer,
  	"visit_image_hint" varchar,
  	"booking_eyebrow" varchar,
  	"booking_heading" varchar,
  	"booking_accent" varchar,
  	"booking_aside_image_id" integer,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "fht_cms"."journal" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_eyebrow" varchar,
  	"hero_heading" varchar,
  	"hero_accent" varchar,
  	"hero_intro" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "fht_cms"."treatments_stats" ADD CONSTRAINT "treatments_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."treatments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."treatments_fits_items" ADD CONSTRAINT "treatments_fits_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."treatments_fits_items" ADD CONSTRAINT "treatments_fits_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."treatments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."treatments_steps_items" ADD CONSTRAINT "treatments_steps_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."treatments_steps_items" ADD CONSTRAINT "treatments_steps_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."treatments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."treatments_aftercare_items" ADD CONSTRAINT "treatments_aftercare_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."treatments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."treatments_faqs" ADD CONSTRAINT "treatments_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."treatments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."treatments" ADD CONSTRAINT "treatments_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."treatments" ADD CONSTRAINT "treatments_card_image_id_media_id_fk" FOREIGN KEY ("card_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."treatments" ADD CONSTRAINT "treatments_related_post_id_posts_id_fk" FOREIGN KEY ("related_post_id") REFERENCES "fht_cms"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."treatments" ADD CONSTRAINT "treatments_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."treatments_rels" ADD CONSTRAINT "treatments_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "fht_cms"."treatments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."treatments_rels" ADD CONSTRAINT "treatments_rels_treatments_fk" FOREIGN KEY ("treatments_id") REFERENCES "fht_cms"."treatments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."posts_faqs" ADD CONSTRAINT "posts_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."posts" ADD CONSTRAINT "posts_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."posts" ADD CONSTRAINT "posts_author_id_team_id_fk" FOREIGN KEY ("author_id") REFERENCES "fht_cms"."team"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."posts" ADD CONSTRAINT "posts_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."_posts_v_version_faqs" ADD CONSTRAINT "_posts_v_version_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."_posts_v" ADD CONSTRAINT "_posts_v_parent_id_posts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "fht_cms"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."_posts_v" ADD CONSTRAINT "_posts_v_version_cover_id_media_id_fk" FOREIGN KEY ("version_cover_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."_posts_v" ADD CONSTRAINT "_posts_v_version_author_id_team_id_fk" FOREIGN KEY ("version_author_id") REFERENCES "fht_cms"."team"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."_posts_v" ADD CONSTRAINT "_posts_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."team" ADD CONSTRAINT "team_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."awards" ADD CONSTRAINT "awards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "fht_cms"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_treatments_fk" FOREIGN KEY ("treatments_id") REFERENCES "fht_cms"."treatments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "fht_cms"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_team_fk" FOREIGN KEY ("team_id") REFERENCES "fht_cms"."team"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_awards_fk" FOREIGN KEY ("awards_id") REFERENCES "fht_cms"."awards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_enquiries_fk" FOREIGN KEY ("enquiries_id") REFERENCES "fht_cms"."enquiries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "fht_cms"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "fht_cms"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "fht_cms"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "fht_cms"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."settings" ADD CONSTRAINT "settings_default_share_image_id_media_id_fk" FOREIGN KEY ("default_share_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."home_trust_points" ADD CONSTRAINT "home_trust_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."home_stats" ADD CONSTRAINT "home_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."home_concerns_items" ADD CONSTRAINT "home_concerns_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."home_concerns_items" ADD CONSTRAINT "home_concerns_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."home_why_items" ADD CONSTRAINT "home_why_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."home_why_items" ADD CONSTRAINT "home_why_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."home_treatments_items" ADD CONSTRAINT "home_treatments_items_link_id_treatments_id_fk" FOREIGN KEY ("link_id") REFERENCES "fht_cms"."treatments"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."home_treatments_items" ADD CONSTRAINT "home_treatments_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."home_treatments_items" ADD CONSTRAINT "home_treatments_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."home_doctor_credentials" ADD CONSTRAINT "home_doctor_credentials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."home_process_steps" ADD CONSTRAINT "home_process_steps_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."home_process_steps" ADD CONSTRAINT "home_process_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."home_faqs" ADD CONSTRAINT "home_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."home" ADD CONSTRAINT "home_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."home" ADD CONSTRAINT "home_doctor_image_id_media_id_fk" FOREIGN KEY ("doctor_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."home" ADD CONSTRAINT "home_cost_image_id_media_id_fk" FOREIGN KEY ("cost_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."home" ADD CONSTRAINT "home_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."about_stats" ADD CONSTRAINT "about_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."about_story_paragraphs" ADD CONSTRAINT "about_story_paragraphs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."about_founder_credentials" ADD CONSTRAINT "about_founder_credentials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."about_values_items" ADD CONSTRAINT "about_values_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."about_values_items" ADD CONSTRAINT "about_values_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."about" ADD CONSTRAINT "about_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."about" ADD CONSTRAINT "about_story_image_id_media_id_fk" FOREIGN KEY ("story_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."about" ADD CONSTRAINT "about_founder_image_id_media_id_fk" FOREIGN KEY ("founder_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."about" ADD CONSTRAINT "about_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."contact_booking_concern_options" ADD CONSTRAINT "contact_booking_concern_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."contact_booking_good_to_know" ADD CONSTRAINT "contact_booking_good_to_know_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "fht_cms"."contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fht_cms"."contact" ADD CONSTRAINT "contact_cards_whatsapp_image_id_media_id_fk" FOREIGN KEY ("cards_whatsapp_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."contact" ADD CONSTRAINT "contact_cards_call_image_id_media_id_fk" FOREIGN KEY ("cards_call_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."contact" ADD CONSTRAINT "contact_cards_visit_image_id_media_id_fk" FOREIGN KEY ("cards_visit_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."contact" ADD CONSTRAINT "contact_visit_image_id_media_id_fk" FOREIGN KEY ("visit_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."contact" ADD CONSTRAINT "contact_booking_aside_image_id_media_id_fk" FOREIGN KEY ("booking_aside_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."contact" ADD CONSTRAINT "contact_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."journal" ADD CONSTRAINT "journal_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "treatments_stats_order_idx" ON "fht_cms"."treatments_stats" USING btree ("_order");
  CREATE INDEX "treatments_stats_parent_id_idx" ON "fht_cms"."treatments_stats" USING btree ("_parent_id");
  CREATE INDEX "treatments_fits_items_order_idx" ON "fht_cms"."treatments_fits_items" USING btree ("_order");
  CREATE INDEX "treatments_fits_items_parent_id_idx" ON "fht_cms"."treatments_fits_items" USING btree ("_parent_id");
  CREATE INDEX "treatments_fits_items_image_idx" ON "fht_cms"."treatments_fits_items" USING btree ("image_id");
  CREATE INDEX "treatments_steps_items_order_idx" ON "fht_cms"."treatments_steps_items" USING btree ("_order");
  CREATE INDEX "treatments_steps_items_parent_id_idx" ON "fht_cms"."treatments_steps_items" USING btree ("_parent_id");
  CREATE INDEX "treatments_steps_items_image_idx" ON "fht_cms"."treatments_steps_items" USING btree ("image_id");
  CREATE INDEX "treatments_aftercare_items_order_idx" ON "fht_cms"."treatments_aftercare_items" USING btree ("_order");
  CREATE INDEX "treatments_aftercare_items_parent_id_idx" ON "fht_cms"."treatments_aftercare_items" USING btree ("_parent_id");
  CREATE INDEX "treatments_faqs_order_idx" ON "fht_cms"."treatments_faqs" USING btree ("_order");
  CREATE INDEX "treatments_faqs_parent_id_idx" ON "fht_cms"."treatments_faqs" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "treatments_slug_idx" ON "fht_cms"."treatments" USING btree ("slug");
  CREATE INDEX "treatments_hero_image_idx" ON "fht_cms"."treatments" USING btree ("hero_image_id");
  CREATE INDEX "treatments_card_image_idx" ON "fht_cms"."treatments" USING btree ("card_image_id");
  CREATE INDEX "treatments_related_post_idx" ON "fht_cms"."treatments" USING btree ("related_post_id");
  CREATE INDEX "treatments_meta_meta_image_idx" ON "fht_cms"."treatments" USING btree ("meta_image_id");
  CREATE INDEX "treatments_updated_at_idx" ON "fht_cms"."treatments" USING btree ("updated_at");
  CREATE INDEX "treatments_created_at_idx" ON "fht_cms"."treatments" USING btree ("created_at");
  CREATE INDEX "treatments_rels_order_idx" ON "fht_cms"."treatments_rels" USING btree ("order");
  CREATE INDEX "treatments_rels_parent_idx" ON "fht_cms"."treatments_rels" USING btree ("parent_id");
  CREATE INDEX "treatments_rels_path_idx" ON "fht_cms"."treatments_rels" USING btree ("path");
  CREATE INDEX "treatments_rels_treatments_id_idx" ON "fht_cms"."treatments_rels" USING btree ("treatments_id");
  CREATE INDEX "posts_faqs_order_idx" ON "fht_cms"."posts_faqs" USING btree ("_order");
  CREATE INDEX "posts_faqs_parent_id_idx" ON "fht_cms"."posts_faqs" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "posts_slug_idx" ON "fht_cms"."posts" USING btree ("slug");
  CREATE INDEX "posts_cover_idx" ON "fht_cms"."posts" USING btree ("cover_id");
  CREATE INDEX "posts_author_idx" ON "fht_cms"."posts" USING btree ("author_id");
  CREATE INDEX "posts_meta_meta_image_idx" ON "fht_cms"."posts" USING btree ("meta_image_id");
  CREATE INDEX "posts_updated_at_idx" ON "fht_cms"."posts" USING btree ("updated_at");
  CREATE INDEX "posts_created_at_idx" ON "fht_cms"."posts" USING btree ("created_at");
  CREATE INDEX "posts__status_idx" ON "fht_cms"."posts" USING btree ("_status");
  CREATE INDEX "_posts_v_version_faqs_order_idx" ON "fht_cms"."_posts_v_version_faqs" USING btree ("_order");
  CREATE INDEX "_posts_v_version_faqs_parent_id_idx" ON "fht_cms"."_posts_v_version_faqs" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_parent_idx" ON "fht_cms"."_posts_v" USING btree ("parent_id");
  CREATE INDEX "_posts_v_version_version_slug_idx" ON "fht_cms"."_posts_v" USING btree ("version_slug");
  CREATE INDEX "_posts_v_version_version_cover_idx" ON "fht_cms"."_posts_v" USING btree ("version_cover_id");
  CREATE INDEX "_posts_v_version_version_author_idx" ON "fht_cms"."_posts_v" USING btree ("version_author_id");
  CREATE INDEX "_posts_v_version_meta_version_meta_image_idx" ON "fht_cms"."_posts_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_posts_v_version_version_updated_at_idx" ON "fht_cms"."_posts_v" USING btree ("version_updated_at");
  CREATE INDEX "_posts_v_version_version_created_at_idx" ON "fht_cms"."_posts_v" USING btree ("version_created_at");
  CREATE INDEX "_posts_v_version_version__status_idx" ON "fht_cms"."_posts_v" USING btree ("version__status");
  CREATE INDEX "_posts_v_created_at_idx" ON "fht_cms"."_posts_v" USING btree ("created_at");
  CREATE INDEX "_posts_v_updated_at_idx" ON "fht_cms"."_posts_v" USING btree ("updated_at");
  CREATE INDEX "_posts_v_latest_idx" ON "fht_cms"."_posts_v" USING btree ("latest");
  CREATE INDEX "team_photo_idx" ON "fht_cms"."team" USING btree ("photo_id");
  CREATE INDEX "team_updated_at_idx" ON "fht_cms"."team" USING btree ("updated_at");
  CREATE INDEX "team_created_at_idx" ON "fht_cms"."team" USING btree ("created_at");
  CREATE INDEX "awards_image_idx" ON "fht_cms"."awards" USING btree ("image_id");
  CREATE INDEX "awards_updated_at_idx" ON "fht_cms"."awards" USING btree ("updated_at");
  CREATE INDEX "awards_created_at_idx" ON "fht_cms"."awards" USING btree ("created_at");
  CREATE INDEX "enquiries_updated_at_idx" ON "fht_cms"."enquiries" USING btree ("updated_at");
  CREATE INDEX "enquiries_created_at_idx" ON "fht_cms"."enquiries" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "fht_cms"."media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "fht_cms"."media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "fht_cms"."media" USING btree ("filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "fht_cms"."media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_large_sizes_large_filename_idx" ON "fht_cms"."media" USING btree ("sizes_large_filename");
  CREATE INDEX "users_sessions_order_idx" ON "fht_cms"."users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "fht_cms"."users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "fht_cms"."users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "fht_cms"."users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "fht_cms"."users" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "fht_cms"."payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "fht_cms"."payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "fht_cms"."payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "fht_cms"."payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "fht_cms"."payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "fht_cms"."payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "fht_cms"."payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_treatments_id_idx" ON "fht_cms"."payload_locked_documents_rels" USING btree ("treatments_id");
  CREATE INDEX "payload_locked_documents_rels_posts_id_idx" ON "fht_cms"."payload_locked_documents_rels" USING btree ("posts_id");
  CREATE INDEX "payload_locked_documents_rels_team_id_idx" ON "fht_cms"."payload_locked_documents_rels" USING btree ("team_id");
  CREATE INDEX "payload_locked_documents_rels_awards_id_idx" ON "fht_cms"."payload_locked_documents_rels" USING btree ("awards_id");
  CREATE INDEX "payload_locked_documents_rels_enquiries_id_idx" ON "fht_cms"."payload_locked_documents_rels" USING btree ("enquiries_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "fht_cms"."payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "fht_cms"."payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_preferences_key_idx" ON "fht_cms"."payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "fht_cms"."payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "fht_cms"."payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "fht_cms"."payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "fht_cms"."payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "fht_cms"."payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "fht_cms"."payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "fht_cms"."payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "fht_cms"."payload_migrations" USING btree ("created_at");
  CREATE INDEX "settings_default_share_image_idx" ON "fht_cms"."settings" USING btree ("default_share_image_id");
  CREATE INDEX "home_trust_points_order_idx" ON "fht_cms"."home_trust_points" USING btree ("_order");
  CREATE INDEX "home_trust_points_parent_id_idx" ON "fht_cms"."home_trust_points" USING btree ("_parent_id");
  CREATE INDEX "home_stats_order_idx" ON "fht_cms"."home_stats" USING btree ("_order");
  CREATE INDEX "home_stats_parent_id_idx" ON "fht_cms"."home_stats" USING btree ("_parent_id");
  CREATE INDEX "home_concerns_items_order_idx" ON "fht_cms"."home_concerns_items" USING btree ("_order");
  CREATE INDEX "home_concerns_items_parent_id_idx" ON "fht_cms"."home_concerns_items" USING btree ("_parent_id");
  CREATE INDEX "home_concerns_items_image_idx" ON "fht_cms"."home_concerns_items" USING btree ("image_id");
  CREATE INDEX "home_why_items_order_idx" ON "fht_cms"."home_why_items" USING btree ("_order");
  CREATE INDEX "home_why_items_parent_id_idx" ON "fht_cms"."home_why_items" USING btree ("_parent_id");
  CREATE INDEX "home_why_items_image_idx" ON "fht_cms"."home_why_items" USING btree ("image_id");
  CREATE INDEX "home_treatments_items_order_idx" ON "fht_cms"."home_treatments_items" USING btree ("_order");
  CREATE INDEX "home_treatments_items_parent_id_idx" ON "fht_cms"."home_treatments_items" USING btree ("_parent_id");
  CREATE INDEX "home_treatments_items_link_idx" ON "fht_cms"."home_treatments_items" USING btree ("link_id");
  CREATE INDEX "home_treatments_items_image_idx" ON "fht_cms"."home_treatments_items" USING btree ("image_id");
  CREATE INDEX "home_doctor_credentials_order_idx" ON "fht_cms"."home_doctor_credentials" USING btree ("_order");
  CREATE INDEX "home_doctor_credentials_parent_id_idx" ON "fht_cms"."home_doctor_credentials" USING btree ("_parent_id");
  CREATE INDEX "home_process_steps_order_idx" ON "fht_cms"."home_process_steps" USING btree ("_order");
  CREATE INDEX "home_process_steps_parent_id_idx" ON "fht_cms"."home_process_steps" USING btree ("_parent_id");
  CREATE INDEX "home_process_steps_image_idx" ON "fht_cms"."home_process_steps" USING btree ("image_id");
  CREATE INDEX "home_faqs_order_idx" ON "fht_cms"."home_faqs" USING btree ("_order");
  CREATE INDEX "home_faqs_parent_id_idx" ON "fht_cms"."home_faqs" USING btree ("_parent_id");
  CREATE INDEX "home_hero_hero_image_idx" ON "fht_cms"."home" USING btree ("hero_image_id");
  CREATE INDEX "home_doctor_doctor_image_idx" ON "fht_cms"."home" USING btree ("doctor_image_id");
  CREATE INDEX "home_cost_cost_image_idx" ON "fht_cms"."home" USING btree ("cost_image_id");
  CREATE INDEX "home_meta_meta_image_idx" ON "fht_cms"."home" USING btree ("meta_image_id");
  CREATE INDEX "about_stats_order_idx" ON "fht_cms"."about_stats" USING btree ("_order");
  CREATE INDEX "about_stats_parent_id_idx" ON "fht_cms"."about_stats" USING btree ("_parent_id");
  CREATE INDEX "about_story_paragraphs_order_idx" ON "fht_cms"."about_story_paragraphs" USING btree ("_order");
  CREATE INDEX "about_story_paragraphs_parent_id_idx" ON "fht_cms"."about_story_paragraphs" USING btree ("_parent_id");
  CREATE INDEX "about_founder_credentials_order_idx" ON "fht_cms"."about_founder_credentials" USING btree ("_order");
  CREATE INDEX "about_founder_credentials_parent_id_idx" ON "fht_cms"."about_founder_credentials" USING btree ("_parent_id");
  CREATE INDEX "about_values_items_order_idx" ON "fht_cms"."about_values_items" USING btree ("_order");
  CREATE INDEX "about_values_items_parent_id_idx" ON "fht_cms"."about_values_items" USING btree ("_parent_id");
  CREATE INDEX "about_values_items_image_idx" ON "fht_cms"."about_values_items" USING btree ("image_id");
  CREATE INDEX "about_hero_hero_image_idx" ON "fht_cms"."about" USING btree ("hero_image_id");
  CREATE INDEX "about_story_story_image_idx" ON "fht_cms"."about" USING btree ("story_image_id");
  CREATE INDEX "about_founder_founder_image_idx" ON "fht_cms"."about" USING btree ("founder_image_id");
  CREATE INDEX "about_meta_meta_image_idx" ON "fht_cms"."about" USING btree ("meta_image_id");
  CREATE INDEX "contact_booking_concern_options_order_idx" ON "fht_cms"."contact_booking_concern_options" USING btree ("_order");
  CREATE INDEX "contact_booking_concern_options_parent_id_idx" ON "fht_cms"."contact_booking_concern_options" USING btree ("_parent_id");
  CREATE INDEX "contact_booking_good_to_know_order_idx" ON "fht_cms"."contact_booking_good_to_know" USING btree ("_order");
  CREATE INDEX "contact_booking_good_to_know_parent_id_idx" ON "fht_cms"."contact_booking_good_to_know" USING btree ("_parent_id");
  CREATE INDEX "contact_cards_cards_whatsapp_image_idx" ON "fht_cms"."contact" USING btree ("cards_whatsapp_image_id");
  CREATE INDEX "contact_cards_cards_call_image_idx" ON "fht_cms"."contact" USING btree ("cards_call_image_id");
  CREATE INDEX "contact_cards_cards_visit_image_idx" ON "fht_cms"."contact" USING btree ("cards_visit_image_id");
  CREATE INDEX "contact_visit_visit_image_idx" ON "fht_cms"."contact" USING btree ("visit_image_id");
  CREATE INDEX "contact_booking_booking_aside_image_idx" ON "fht_cms"."contact" USING btree ("booking_aside_image_id");
  CREATE INDEX "contact_meta_meta_image_idx" ON "fht_cms"."contact" USING btree ("meta_image_id");
  CREATE INDEX "journal_meta_meta_image_idx" ON "fht_cms"."journal" USING btree ("meta_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "fht_cms"."treatments_stats" CASCADE;
  DROP TABLE "fht_cms"."treatments_fits_items" CASCADE;
  DROP TABLE "fht_cms"."treatments_steps_items" CASCADE;
  DROP TABLE "fht_cms"."treatments_aftercare_items" CASCADE;
  DROP TABLE "fht_cms"."treatments_faqs" CASCADE;
  DROP TABLE "fht_cms"."treatments" CASCADE;
  DROP TABLE "fht_cms"."treatments_rels" CASCADE;
  DROP TABLE "fht_cms"."posts_faqs" CASCADE;
  DROP TABLE "fht_cms"."posts" CASCADE;
  DROP TABLE "fht_cms"."_posts_v_version_faqs" CASCADE;
  DROP TABLE "fht_cms"."_posts_v" CASCADE;
  DROP TABLE "fht_cms"."team" CASCADE;
  DROP TABLE "fht_cms"."awards" CASCADE;
  DROP TABLE "fht_cms"."enquiries" CASCADE;
  DROP TABLE "fht_cms"."media" CASCADE;
  DROP TABLE "fht_cms"."users_sessions" CASCADE;
  DROP TABLE "fht_cms"."users" CASCADE;
  DROP TABLE "fht_cms"."payload_kv" CASCADE;
  DROP TABLE "fht_cms"."payload_locked_documents" CASCADE;
  DROP TABLE "fht_cms"."payload_locked_documents_rels" CASCADE;
  DROP TABLE "fht_cms"."payload_preferences" CASCADE;
  DROP TABLE "fht_cms"."payload_preferences_rels" CASCADE;
  DROP TABLE "fht_cms"."payload_migrations" CASCADE;
  DROP TABLE "fht_cms"."settings" CASCADE;
  DROP TABLE "fht_cms"."home_trust_points" CASCADE;
  DROP TABLE "fht_cms"."home_stats" CASCADE;
  DROP TABLE "fht_cms"."home_concerns_items" CASCADE;
  DROP TABLE "fht_cms"."home_why_items" CASCADE;
  DROP TABLE "fht_cms"."home_treatments_items" CASCADE;
  DROP TABLE "fht_cms"."home_doctor_credentials" CASCADE;
  DROP TABLE "fht_cms"."home_process_steps" CASCADE;
  DROP TABLE "fht_cms"."home_faqs" CASCADE;
  DROP TABLE "fht_cms"."home" CASCADE;
  DROP TABLE "fht_cms"."about_stats" CASCADE;
  DROP TABLE "fht_cms"."about_story_paragraphs" CASCADE;
  DROP TABLE "fht_cms"."about_founder_credentials" CASCADE;
  DROP TABLE "fht_cms"."about_values_items" CASCADE;
  DROP TABLE "fht_cms"."about" CASCADE;
  DROP TABLE "fht_cms"."contact_booking_concern_options" CASCADE;
  DROP TABLE "fht_cms"."contact_booking_good_to_know" CASCADE;
  DROP TABLE "fht_cms"."contact" CASCADE;
  DROP TABLE "fht_cms"."journal" CASCADE;
  DROP TYPE "fht_cms"."enum_posts_category";
  DROP TYPE "fht_cms"."enum_posts_status";
  DROP TYPE "fht_cms"."enum__posts_v_version_category";
  DROP TYPE "fht_cms"."enum__posts_v_version_status";
  DROP TYPE "fht_cms"."enum_enquiries_status";
  DROP TYPE "fht_cms"."enum_users_role";`)
}
