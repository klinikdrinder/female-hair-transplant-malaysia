import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "fht_cms"."enum_users_role" AS ENUM('admin', 'editor');
  ALTER TABLE "fht_cms"."users" ADD COLUMN "name" varchar NOT NULL;
  ALTER TABLE "fht_cms"."users" ADD COLUMN "role" "fht_cms"."enum_users_role" DEFAULT 'editor' NOT NULL;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "fht_cms"."users" DROP COLUMN "name";
  ALTER TABLE "fht_cms"."users" DROP COLUMN "role";
  DROP TYPE "fht_cms"."enum_users_role";`)
}
