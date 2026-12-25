import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "home_hero_platforms" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  ALTER TABLE "organisation" ADD COLUMN "tagline" varchar;
  ALTER TABLE "home" ADD COLUMN "hero_statement" varchar;
  ALTER TABLE "home_hero_platforms" ADD CONSTRAINT "home_hero_platforms_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "home_hero_platforms_order_idx" ON "home_hero_platforms" USING btree ("_order");
  CREATE INDEX "home_hero_platforms_parent_id_idx" ON "home_hero_platforms" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "home_hero_platforms" CASCADE;
  ALTER TABLE "organisation" DROP COLUMN "tagline";
  ALTER TABLE "home" DROP COLUMN "hero_statement";`)
}
