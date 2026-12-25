# Vivek Jyoti Mission

A Next.js App Router website, Payload CMS, and PostgreSQL event registration platform for Vivek Jyoti Mission Public Charitable Trust.

## Run locally

Install Node.js 22 using the version in `.nvmrc`, or use a compatible Node.js 24 release. Start PostgreSQL 17 using `docker compose up -d postgres` or supply a local or hosted PostgreSQL database.

```sh
npm ci
cp .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Set the printed value as `PAYLOAD_SECRET`. Set `DATABASE_URL` for your database. Keep `DEMO_CONTENT=true` for sample events.

```sh
npm run migrate
npm run seed:content
npm run seed
npm run dev
```

Open [the website](http://localhost:3000) and [Payload admin](http://localhost:3000/admin). On the first visit, Payload prompts you to create the first super administrator. The content seed adds the Trust’s copy, navigation and event categories without replacing existing CMS entries. The demo seed adds fictional event listings and images with Wikimedia Commons attributions. The event lists are live CMS data after seeding.

## Production deployment

1. Provision managed PostgreSQL with TLS, automated backups, and a restricted network path. Use one database for Payload and the booking transaction layer. The runtime uses Node.js and requires both a web process and a scheduled HTTPS request. Set `SITE_URL` to the public HTTPS origin.
2. Supply a long, random `PAYLOAD_SECRET` and `MAINTENANCE_SECRET`. Set `DEMO_CONTENT=false`. Run `npm ci`, `npm run migrate`, `npm run build`, and `npm start`. Run migrations once from the deployment pipeline before switching the traffic to the new release. Use `npm run payload -- migrate:status` to inspect migration history.
3. Set the Cloudinary cloud name, API key and secret before publishing media. Use a dedicated Cloudinary environment. In local development, omitting these variables enables local disk storage. Upload local-only files again if you move them to a cloud environment.
4. Set Razorpay key ID, API secret, and a separate webhook signing secret. In the Razorpay dashboard, configure automatic capture and subscribe to `payment.captured` at `https://your-domain/api/platform/razorpay-webhook`. Validate the entire checkout in Razorpay Test Mode before exchanging the credentials for Live Mode.
5. Verify a Resend sending domain, then set `RESEND_API_KEY` and `BOOKING_FROM_EMAIL` using the verified address. Schedule an authenticated `POST /api/platform/maintenance` every five minutes with `Authorization: Bearer <MAINTENANCE_SECRET>`. This expires unused holds, prunes the rate-limit table and retries pending ticket email delivery.
6. Apply ingress rate limits for public routes and Payload authentication. For per-client limits in the app, set `TRUSTED_IP_HEADER` to the name of the single-address header your proxy always overwrites. The application uses a shared bucket when this value is unset. Restrict availability and download traffic by IP at the proxy for higher-volume events.
7. Create the first super administrator while the installation is private. Publish official Trust contact details, policy text, branding and verified event content before public launch. The Privacy, Terms and Cancellation pages carry a pending-publication placeholder until they have published CMS content.

Cloudinary, Razorpay and Resend credentials are server-side. The Razorpay public checkout key is sent only when a paid order is prepared. Booking access tokens are scoped to the booking through HTTP-only cookies. The confirmation email URL carries its token in a fragment and exchanges it from the browser for that cookie. Send authenticated traffic over HTTPS.

## Migrations and backups

Payload's schema and version-history tables are in `src/migrations`. The hand-written booking migration adds rate-limit storage, database guards and operational indexes. Generate a new migration for CMS schema changes with `npm run payload -- migrate:create describe_change` and test upgrades from the previous schema in a separate database. Keep `push` disabled and include migrations in the deployment artifact.

Take an encrypted PostgreSQL snapshot before each migration and retain routine managed backups. A portable export can be made with `pg_dump --format=custom --no-owner --file=vjm.dump "$DATABASE_URL"`. Store the dump in access-controlled encrypted storage. Rehearse `pg_restore --no-owner --dbname="$RESTORE_DATABASE_URL" vjm.dump` against an empty recovery database. Back up the Cloudinary account separately, and save deployment secrets in your secret manager. Document retention periods for bookings, enquiries and backups with the Trust.

## Tests

```sh
npm run typecheck
npm test
DATABASE_URL=postgresql://... PAYLOAD_SECRET=local-test-secret npm run test:integration
npm run build
```

Use an isolated migrated database for integration tests. They create and clean up their own event, booking, payment and check-in fixtures. See [administrator instructions](docs/admin.md) and the [implementation report](docs/implementation-report.md).

## Phase 2 content and payments

After applying migrations, run `npm run seed:phase-two` to import the Media Conclave Series, the five activity pages, supporting organisations, brochure records and sponsorship categories. The seed can run repeatedly. It leaves existing collection records intact, fills empty homepage settings and upgrades only the earlier stock navigation. No historical event date or venue is inferred from the brochure. Run `npm run demo:unpublish` to review the fictional events selected for unpublishing and `npm run demo:unpublish -- --apply` after taking a production backup. Existing booking, ticket and payment records are retained.

Phase 2 public routes include `/media-conclave`, `/activities/[slug]`, `/initiatives/[slug]`, `/news/[slug]`, `/donate`, private donation acknowledgements at `/donate/[reference]`, `/partnerships` and `/volunteer`. The same Razorpay webhook handles two separate transaction types after signature validation. Donation orders, capture reconciliation, acknowledgements and CSV exports use separate donation records with super-admin financial access. Use a Razorpay Test Mode account approved for donations before enabling `DONATIONS_ONLINE_ENABLED` and approving online donations in **Donation Settings**. Bank transfers and UPI each require separate verification by a super administrator. The source materials disagree on the account number, so the seed omits banking and UPI details.

Set `PARTNERSHIP_NOTIFY_EMAIL` to the approved administrator inbox. The maintenance endpoint also retries donation receipts and partnership enquiry notices via Resend. Bank and UPI transactions are reconciled outside the automatic Razorpay receipt workflow.

### Phase 2 launch checks

- Publish approved legal policies, the original high-resolution mark and authorised Trust contact information.
- Confirm the two historical event dates, venues, speaker details and remarks, then publish as completed without enabling registration for past editions.
- Review each proposed district location and verify its geography before showing it publicly. The brochure pairs Uttar Dinajpur with Kantaji Temple. The Bangladesh Tourism Board identifies the named temple in Dinajpur, Bangladesh. [Bangladesh Tourism Board](https://beautifulbangladesh.gov.bd/district-destination/dinajpur/heritage/62)
- Approve sponsorship benefits and partnership identities before publishing. Verify the source and measurement date for every public reach figure and resolve the undefined media impressions unit.
- Confirm bank and UPI details against Trust records, then run a complete Razorpay Test Mode donation, signed webhook capture, receipt and CSV reconciliation. Verify Resend notifications, Cloudinary delivery and production-domain share cards.
