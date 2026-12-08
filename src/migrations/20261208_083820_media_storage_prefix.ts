import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fht_cms"."media" ADD COLUMN "prefix" varchar DEFAULT 'fht-media';
  ALTER TABLE "fht_cms"."media" ADD COLUMN "_objectkey" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fht_cms"."media" DROP COLUMN "prefix";
  ALTER TABLE "fht_cms"."media" DROP COLUMN "_objectkey";`)
}
