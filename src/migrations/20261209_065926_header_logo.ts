import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fht_cms"."settings" ADD COLUMN "logo_id" integer;
  ALTER TABLE "fht_cms"."settings" ADD CONSTRAINT "settings_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "fht_cms"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "settings_logo_idx" ON "fht_cms"."settings" USING btree ("logo_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fht_cms"."settings" DROP CONSTRAINT "settings_logo_id_media_id_fk";
  
  DROP INDEX "fht_cms"."settings_logo_idx";
  ALTER TABLE "fht_cms"."settings" DROP COLUMN "logo_id";`)
}
