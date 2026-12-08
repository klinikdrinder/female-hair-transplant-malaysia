import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fht_cms"."treatments" ADD COLUMN "aftercare_image_id" integer;
  ALTER TABLE "fht_cms"."treatments" ADD COLUMN "faq_image_id" integer;
  ALTER TABLE "fht_cms"."home" ADD COLUMN "faq_image_id" integer;
  ALTER TABLE "fht_cms"."home" ADD COLUMN "cta_heading" varchar DEFAULT 'Ready to talk,';
  ALTER TABLE "fht_cms"."home" ADD COLUMN "cta_accent" varchar DEFAULT 'woman to woman?';
  ALTER TABLE "fht_cms"."home" ADD COLUMN "cta_intro" varchar DEFAULT 'Send a few photos on WhatsApp for a free first view, or book a private consultation in Subang Jaya.';
  ALTER TABLE "fht_cms"."home" ADD COLUMN "cta_image_id" integer;
  ALTER TABLE "fht_cms"."about" ADD COLUMN "cta_image_id" integer;
  ALTER TABLE "fht_cms"."contact" ADD COLUMN "hero_image_id" integer;
  ALTER TABLE "fht_cms"."contact" ADD COLUMN "hero_image_hint" varchar;
  ALTER TABLE "fht_cms"."journal" ADD COLUMN "hero_image_id" integer;
  ALTER TABLE "fht_cms"."journal" ADD COLUMN "hero_image_hint" varchar;
  ALTER TABLE "fht_cms"."treatments" ADD CONSTRAINT "treatments_aftercare_image_id_media_id_fk" FOREIGN KEY ("aftercare_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."treatments" ADD CONSTRAINT "treatments_faq_image_id_media_id_fk" FOREIGN KEY ("faq_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."home" ADD CONSTRAINT "home_faq_image_id_media_id_fk" FOREIGN KEY ("faq_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."home" ADD CONSTRAINT "home_cta_image_id_media_id_fk" FOREIGN KEY ("cta_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."about" ADD CONSTRAINT "about_cta_image_id_media_id_fk" FOREIGN KEY ("cta_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."contact" ADD CONSTRAINT "contact_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fht_cms"."journal" ADD CONSTRAINT "journal_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "treatments_aftercare_aftercare_image_idx" ON "fht_cms"."treatments" USING btree ("aftercare_image_id");
  CREATE INDEX "treatments_faq_image_idx" ON "fht_cms"."treatments" USING btree ("faq_image_id");
  CREATE INDEX "home_faq_image_idx" ON "fht_cms"."home" USING btree ("faq_image_id");
  CREATE INDEX "home_cta_cta_image_idx" ON "fht_cms"."home" USING btree ("cta_image_id");
  CREATE INDEX "about_cta_cta_image_idx" ON "fht_cms"."about" USING btree ("cta_image_id");
  CREATE INDEX "contact_hero_hero_image_idx" ON "fht_cms"."contact" USING btree ("hero_image_id");
  CREATE INDEX "journal_hero_hero_image_idx" ON "fht_cms"."journal" USING btree ("hero_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fht_cms"."treatments" DROP CONSTRAINT "treatments_aftercare_image_id_media_id_fk";
  
  ALTER TABLE "fht_cms"."treatments" DROP CONSTRAINT "treatments_faq_image_id_media_id_fk";
  
  ALTER TABLE "fht_cms"."home" DROP CONSTRAINT "home_faq_image_id_media_id_fk";
  
  ALTER TABLE "fht_cms"."home" DROP CONSTRAINT "home_cta_image_id_media_id_fk";
  
  ALTER TABLE "fht_cms"."about" DROP CONSTRAINT "about_cta_image_id_media_id_fk";
  
  ALTER TABLE "fht_cms"."contact" DROP CONSTRAINT "contact_hero_image_id_media_id_fk";
  
  ALTER TABLE "fht_cms"."journal" DROP CONSTRAINT "journal_hero_image_id_media_id_fk";
  
  DROP INDEX "fht_cms"."treatments_aftercare_aftercare_image_idx";
  DROP INDEX "fht_cms"."treatments_faq_image_idx";
  DROP INDEX "fht_cms"."home_faq_image_idx";
  DROP INDEX "fht_cms"."home_cta_cta_image_idx";
  DROP INDEX "fht_cms"."about_cta_cta_image_idx";
  DROP INDEX "fht_cms"."contact_hero_hero_image_idx";
  DROP INDEX "fht_cms"."journal_hero_hero_image_idx";
  ALTER TABLE "fht_cms"."treatments" DROP COLUMN "aftercare_image_id";
  ALTER TABLE "fht_cms"."treatments" DROP COLUMN "faq_image_id";
  ALTER TABLE "fht_cms"."home" DROP COLUMN "faq_image_id";
  ALTER TABLE "fht_cms"."home" DROP COLUMN "cta_heading";
  ALTER TABLE "fht_cms"."home" DROP COLUMN "cta_accent";
  ALTER TABLE "fht_cms"."home" DROP COLUMN "cta_intro";
  ALTER TABLE "fht_cms"."home" DROP COLUMN "cta_image_id";
  ALTER TABLE "fht_cms"."about" DROP COLUMN "cta_image_id";
  ALTER TABLE "fht_cms"."contact" DROP COLUMN "hero_image_id";
  ALTER TABLE "fht_cms"."contact" DROP COLUMN "hero_image_hint";
  ALTER TABLE "fht_cms"."journal" DROP COLUMN "hero_image_id";
  ALTER TABLE "fht_cms"."journal" DROP COLUMN "hero_image_hint";`)
}
