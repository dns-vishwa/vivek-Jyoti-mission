import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs) {
  await db.execute(sql`
    CREATE TABLE app_rate_limits (
      key varchar(64) NOT NULL,
      bucket bigint NOT NULL,
      count integer NOT NULL CHECK(count > 0),
      PRIMARY KEY(key, bucket)
    );
    CREATE INDEX app_rate_limits_bucket_idx ON app_rate_limits(bucket);
    CREATE INDEX bookings_live_inventory_idx ON bookings(event_id, category_id, status, expires_at)
      WHERE status IN ('pending', 'confirmed');
    CREATE INDEX bookings_email_queue_idx ON bookings(id, email_attempt_at)
      WHERE status = 'confirmed' AND email_sent_at IS NULL;
    ALTER TABLE bookings ADD CONSTRAINT bookings_quantity_range CHECK(quantity BETWEEN 1 AND 12 AND quantity = trunc(quantity));
    ALTER TABLE bookings ADD CONSTRAINT bookings_amount_range CHECK(amount_paise BETWEEN 0 AND 1200000000 AND amount_paise = trunc(amount_paise));
    ALTER TABLE ticket_categories ADD CONSTRAINT ticket_categories_price_guard CHECK(price_paise BETWEEN 0 AND 100000000 AND price_paise = trunc(price_paise));
    ALTER TABLE ticket_categories ADD CONSTRAINT ticket_categories_capacity_guard CHECK(capacity BETWEEN 1 AND 100000 AND capacity = trunc(capacity));
  `)
}

export async function down({ db }: MigrateDownArgs) {
  await db.execute(sql`
    ALTER TABLE ticket_categories DROP CONSTRAINT ticket_categories_capacity_guard, DROP CONSTRAINT ticket_categories_price_guard;
    ALTER TABLE bookings DROP CONSTRAINT bookings_amount_range, DROP CONSTRAINT bookings_quantity_range;
    DROP INDEX bookings_email_queue_idx;
    DROP INDEX bookings_live_inventory_idx;
    DROP TABLE app_rate_limits;
  `)
}
