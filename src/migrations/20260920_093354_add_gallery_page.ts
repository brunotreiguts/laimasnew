import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "gallery_page_images" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL
  );
  
  CREATE TABLE "gallery_page_images_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "gallery_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "gallery_page_locales" (
  	"eyebrow" varchar NOT NULL,
  	"heading" varchar NOT NULL,
  	"intro_text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "site_settings_locales" ADD COLUMN "nav_labels_gallery" varchar;
  ALTER TABLE "gallery_page_images" ADD CONSTRAINT "gallery_page_images_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "gallery_page_images" ADD CONSTRAINT "gallery_page_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gallery_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gallery_page_images_locales" ADD CONSTRAINT "gallery_page_images_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gallery_page_images"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gallery_page_locales" ADD CONSTRAINT "gallery_page_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gallery_page"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "gallery_page_images_order_idx" ON "gallery_page_images" USING btree ("_order");
  CREATE INDEX "gallery_page_images_parent_id_idx" ON "gallery_page_images" USING btree ("_parent_id");
  CREATE INDEX "gallery_page_images_image_idx" ON "gallery_page_images" USING btree ("image_id");
  CREATE UNIQUE INDEX "gallery_page_images_locales_locale_parent_id_unique" ON "gallery_page_images_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "gallery_page_locales_locale_parent_id_unique" ON "gallery_page_locales" USING btree ("_locale","_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "gallery_page_images" CASCADE;
  DROP TABLE "gallery_page_images_locales" CASCADE;
  DROP TABLE "gallery_page" CASCADE;
  DROP TABLE "gallery_page_locales" CASCADE;
  ALTER TABLE "site_settings_locales" DROP COLUMN "nav_labels_gallery";`)
}
