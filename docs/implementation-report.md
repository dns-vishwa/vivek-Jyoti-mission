# Implementation report

## Deliverables

The workspace contains the Next.js website, Payload administration, PostgreSQL schema and migrations, environment template, sample seed, deployment and administrator documentation, and automated tests.

The public site includes home, Trust information, vision and mission, event listings and archives, event details, grouped media, contact enquiries, ticket checkout and confirmation, policy pages, photo attribution, canonical URLs, structured data, sitemap and robots rules. Sample events and unprovided policy copy are identified on the website.

Payload manages event publication, archive controls, photos, videos, content pages, organisation settings, ticket categories and staff access. The admin dashboard reads the same booking, ticket and payment records that the registration service writes, and provides attendee CSV downloads.

## Functional and security verification

- PostgreSQL migrations and an idempotent demo seed ran against local PostgreSQL. Payload integration tests cover draft isolation, persistent slugs, archiving, unpublishing and booking access restrictions.
- Booking tests cover request idempotency, concurrent inventory allocation, captured-payment matching, duplicate webhook delivery, expired holds, mismatched amounts, ticket PDF generation and concurrent duplicate check-in. The order API is mocked in the automated paid-flow test.
- Server-side protections include role checks, scoped HTTP-only booking credentials, validated input, origin validation for browser writes, database-backed rate limiting, Razorpay raw-body signature verification, transaction locks, database constraints, and attachment filenames generated from booking references.
- The production build passed. Chrome exercised the public navigation, mobile gallery and lightbox, event social metadata, free booking, PDF download, unauthenticated booking isolation, admin entry, robots.txt and sitemap. Signed-in browser checks verified the operations dashboard, manager CSV download, check-in staff interface, export denial for check-in staff and contact enquiry persistence.
- A clean lockfile install reported zero npm audit vulnerabilities. Next.js, Sharp, PostCSS and several transitive packages were updated and the lockfile records the verified versions.
- The desktop and mobile layouts were inspected in Chrome at 1,440 and 390 CSS pixels. The desktop hero transfer is approximately 323 KB and the mobile derivative is approximately 83 KB. Gallery imagery is lazy-loaded and YouTube players wait for a play interaction. Media published through Cloudinary uses its width and delivery transformations. On the local production build, a warm homepage request reached its first byte in 77 ms and one desktop browser navigation completed loading in 3.4 seconds.

## Deployment verification still required

Cloudinary uploads and CDN delivery, a Razorpay Test Mode checkout and webhook delivery, Resend email delivery, production domain metadata previews, and the hosted environment’s load profile require the deployment's own settings and provider accounts. Run those checks before going live. The sample uses local media and PostgreSQL.

Refund cases are recorded for administrator review. The payment operator issues approved refunds in the Razorpay dashboard. The Trust must publish approved policies, official contact information, event details and media before public launch.

## Mission content update

The supplied Mission brief now informs the homepage, About, Vision & Mission, Activities, Media & Digital Initiatives, News & Updates, and Support pages. A production browser pass verified the archival Swami Vivekananda portrait, the Mission copy, scientific farming event filters, digital media links, the donation enquiry link and mobile navigation. The portrait is a 94 KB WebP derivative. The source file’s bank details are held pending verification. The public support path is an enquiry flow.

## Phase 2 expansion

Phase 2 extends the existing application and its Payload schema in place. The additive migrations are `20261223_144226_phase_two`, `20261223_145035_phase_two_navigation` and `20261223_145453_phase_two_controls`.

- Added Activities, Initiatives, News & Updates, District Roadmap, Partners & Organisations, Sponsorship Categories, Partnership Enquiries, Volunteer Applications, Impact Statistics and Donations. Added Homepage Sections and restricted Donation Settings globals. Extended event records with initiative links, speaker contributions, press coverage, updates, associated organisations and gallery credits.
- The official-content seed imports five activity records, the Media Conclave Series, four digital and supporting organisations, two historical event drafts with eight attributed speaker contributions, 13 proposed roadmap entries, seven unpublished reach figures and 12 sponsorship categories. It preserves existing records. The brochure-derived source used by the importer is in `scripts/content/conclave-brochure.json`.
- Historical drafts have no invented dates, venues or attendance records. Roadmap entries and impact figures are hidden by default. The brochure’s Kantaji Temple proposal requires a location correction before publication. [Bangladesh Tourism Board](https://beautifulbangladesh.gov.bd/district-destination/dinajpur/heritage/62)
- Added browser-accessible previews gated by Payload roles, current publication queries, activity and article detail pages, the Media Conclave Series landing page, a donation flow and partnership and volunteer forms. The poster is retained as a reference and the public site uses the separately attributed archival portrait. Branding can receive the original mark through Payload.
- Donation payments have distinct order and acknowledgement records and use the existing signed-webhook entry point. Only captured and amount-matched donations generate the downloadable PDF and queued acknowledgement email. Offline bank and UPI methods require separate administrator verification. The conflicting account numbers were excluded from application data and public output.

### Phase 2 verification

- TypeScript and the production build passed. Five unit tests and nine PostgreSQL integration tests passed, including the existing booking and payment checks and the new donation capture, idempotency and privacy checks. The production npm audit reported zero vulnerabilities.
- Desktop and mobile Chrome checks passed for homepage and dropdown navigation, the Conclave landing page, published and private content boundaries, news metadata, Bengali text, photo lightbox, three-item video carousel and privacy-enhanced embed, and local partnership and volunteer submissions. Temporary records were used for the browser checks. The authenticated browser pass also verified access to a dateless historical draft, super-admin donation CSV access, manager export denial, and an existing free event booking through PDF ticket download. A YouTube player route and Razorpay order creation were mocked in verification.

### Phase 2 UI & Civilisational Editorial Refinement

- Synced the full 666-line, 19-section `Vivek_Jyoti_Mission_Website_Content.txt` into the workspace alongside `scripts/content/conclave-brochure.json`.
- Redesigned the frontend visual system (`src/app/(site)/site.css`, `src/components/Emblem.tsx`, `public/mark.svg`) with an institutional Indian heritage editorial palette (parchment ivory, deep Belur maroon, sacred saffron, burnished gold), Cormorant Garamond editorial headings, DM Sans body typography, Noto Serif Bengali script support, a custom Jyoti flame & diya seal, and Phosphor Light focus-area icons.
- Upgraded all public routes (`/`, `/about`, `/vision-mission`, `/activities`, `/activities/[slug]`, `/media-conclave`, `/events`, `/events/[slug]`, `/gallery`, `/news`, `/news/[slug]`, `/media`, `/support`, `/donate`, `/partnerships`, `/volunteer`, `/contact`) with structured editorial hierarchy while maintaining strict CMS manageability and database-optional local developer fallback resilience.
- Organised all Payload CMS collections and globals into five intuitive non-technical sidebar groups (**Content Management**, **Events & Conclaves**, **Media**, **Support & Partnerships**, **Administration**), hiding internal/technical collections (`tickets`, `payments`, `ticket-categories`, `event-categories`, `announcements`, `initiatives`, `district-roadmap`, `sponsorship-categories`, `impact-statistics`, `partnership-enquiries`, `volunteer-applications`) from the everyday sidebar without deleting database tables or weakening RBAC.
- Reorganised the `Events` editor into 7 clean tabs (**Event Details**, **Speakers & Agenda**, **Tickets & Registration**, **Photo Gallery**, **YouTube Videos**, **Post-Event Report**, **SEO & Publishing**) with collapsed Bengali translation and custom registration question sections, while keeping all database column names and migrations unchanged.
- Simplified `Homepage`, `Website Settings`, `Footer Content`, `Logo & Default SEO`, and `Donation Information` with plain-English field labels and collapsed SEO panels, and redesigned `src/cms/Dashboard.tsx` in the Trust's maroon, ivory, and saffron palette with live database metrics and one-click shortcuts (`Create New Event`, `Upload Photographs`, `Publish News`, `Manage Bookings`, `Edit Homepage`, `QR Check-In Scanner`).

### Approval and provider dependencies

The Trust must confirm historical event dates and venues, correct or approve individual proposed roadmap venues, verify speaker credits and brochure figures, approve sponsorship benefits, supply the original logo and published contact details, and resolve the disputed bank account number. UPI details and provider authorisation must be approved before activation. Live Cloudinary upload and delivery, Razorpay donation capture and signed delivery, and Resend acknowledgement and partnership notifications require provider credentials. Keep donation methods disabled until the applicable checks are complete.
