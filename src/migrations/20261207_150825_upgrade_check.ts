import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "users" ADD COLUMN "reset_password_requested_at" timestamp(3) with time zone;
  CREATE INDEX "media_locales_parent_id_idx" ON "media_locales" USING btree ("_parent_id");
  CREATE INDEX "services_locales_parent_id_idx" ON "services_locales" USING btree ("_parent_id");
  CREATE INDEX "pricing_items_locales_parent_id_idx" ON "pricing_items_locales" USING btree ("_parent_id");
  CREATE INDEX "specialists_locales_parent_id_idx" ON "specialists_locales" USING btree ("_parent_id");
  CREATE INDEX "site_settings_locales_parent_id_idx" ON "site_settings_locales" USING btree ("_parent_id");
  CREATE INDEX "home_page_stats_locales_parent_id_idx" ON "home_page_stats_locales" USING btree ("_parent_id");
  CREATE INDEX "home_page_locales_parent_id_idx" ON "home_page_locales" USING btree ("_parent_id");
  CREATE INDEX "about_page_philosophy_symbols_locales_parent_id_idx" ON "about_page_philosophy_symbols_locales" USING btree ("_parent_id");
  CREATE INDEX "about_page_locales_parent_id_idx" ON "about_page_locales" USING btree ("_parent_id");
  CREATE INDEX "services_page_locales_parent_id_idx" ON "services_page_locales" USING btree ("_parent_id");
  CREATE INDEX "contact_page_locales_parent_id_idx" ON "contact_page_locales" USING btree ("_parent_id");
  CREATE INDEX "pricing_page_locales_parent_id_idx" ON "pricing_page_locales" USING btree ("_parent_id");
  CREATE INDEX "specialists_page_locales_parent_id_idx" ON "specialists_page_locales" USING btree ("_parent_id");
  CREATE INDEX "gallery_page_images_locales_parent_id_idx" ON "gallery_page_images_locales" USING btree ("_parent_id");
  CREATE INDEX "gallery_page_locales_parent_id_idx" ON "gallery_page_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "media_locales_parent_id_idx";
  DROP INDEX "services_locales_parent_id_idx";
  DROP INDEX "pricing_items_locales_parent_id_idx";
  DROP INDEX "specialists_locales_parent_id_idx";
  DROP INDEX "site_settings_locales_parent_id_idx";
  DROP INDEX "home_page_stats_locales_parent_id_idx";
  DROP INDEX "home_page_locales_parent_id_idx";
  DROP INDEX "about_page_philosophy_symbols_locales_parent_id_idx";
  DROP INDEX "about_page_locales_parent_id_idx";
  DROP INDEX "services_page_locales_parent_id_idx";
  DROP INDEX "contact_page_locales_parent_id_idx";
  DROP INDEX "pricing_page_locales_parent_id_idx";
  DROP INDEX "specialists_page_locales_parent_id_idx";
  DROP INDEX "gallery_page_images_locales_parent_id_idx";
  DROP INDEX "gallery_page_locales_parent_id_idx";
  ALTER TABLE "users" DROP COLUMN "reset_password_requested_at";`)
}
