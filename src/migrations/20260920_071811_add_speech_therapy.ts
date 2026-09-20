import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_services_icon" ADD VALUE 'speech-therapy' BEFORE 'parent-groups';
  ALTER TYPE "public"."enum_specialists_sections" ADD VALUE 'speech-therapy';
  ALTER TABLE "site_settings_locales" ADD COLUMN "nav_labels_speech_therapy" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "services" ALTER COLUMN "icon" SET DATA TYPE text;
  DROP TYPE "public"."enum_services_icon";
  CREATE TYPE "public"."enum_services_icon" AS ENUM('sand', 'montessori', 'psychology', 'special-ed', 'parent-groups', 'consultation');
  ALTER TABLE "services" ALTER COLUMN "icon" SET DATA TYPE "public"."enum_services_icon" USING "icon"::"public"."enum_services_icon";
  ALTER TABLE "specialists_sections" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_specialists_sections";
  CREATE TYPE "public"."enum_specialists_sections" AS ENUM('psychology', 'sand', 'montessori', 'special-ed');
  ALTER TABLE "specialists_sections" ALTER COLUMN "value" SET DATA TYPE "public"."enum_specialists_sections" USING "value"::"public"."enum_specialists_sections";
  ALTER TABLE "site_settings_locales" DROP COLUMN "nav_labels_speech_therapy";`)
}
