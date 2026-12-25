import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "sponsorship_categories" ADD COLUMN "enquiries_open" boolean DEFAULT false;
  ALTER TABLE "organisation" ADD COLUMN "partnership_email" varchar;
  ALTER TABLE "homepage_sections_sections" ADD COLUMN "link_label" varchar;
  ALTER TABLE "homepage_sections_sections" ADD COLUMN "link_href" varchar;
  ALTER TABLE "homepage_sections" ADD COLUMN "partner_label" varchar;
  ALTER TABLE "homepage_sections" ADD COLUMN "partner_href" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "sponsorship_categories" DROP COLUMN "enquiries_open";
  ALTER TABLE "organisation" DROP COLUMN "partnership_email";
  ALTER TABLE "homepage_sections_sections" DROP COLUMN "link_label";
  ALTER TABLE "homepage_sections_sections" DROP COLUMN "link_href";
  ALTER TABLE "homepage_sections" DROP COLUMN "partner_label";
  ALTER TABLE "homepage_sections" DROP COLUMN "partner_href";`)
}
