# Administrator guide

## Simplified CMS Navigation

The Payload CMS sidebar is organised into five clear sections for non-technical staff:

| Sidebar Group | Visible Items |
| --- | --- |
| **Content Management** | Homepage, Featured Events & Homepage Sections, Pages, Activities, News & Updates |
| **Events & Conclaves** | Manage Events, Ticket Bookings, Speakers (plus **QR Check-In Scanner** on the Dashboard) |
| **Media** | Media Library |
| **Support & Partnerships** | Donations (Super Admin only), Partners & Sponsors, Enquiries |
| **Administration** | Website Settings, Navigation Menu, Footer Content, Logo & Default SEO, Donation Information (Super Admin only), Users & Permissions |

Technical and internal records (`tickets`, `payments`, `ticket-categories`, `event-categories`, `announcements`, `initiatives`, `district-roadmap`, `sponsorship-categories`, `impact-statistics`, `partnership-enquiries`, `volunteer-applications`) are hidden from the everyday sidebar while preserving all database records, API routes, and role-based permissions. Partnership and volunteer enquiries are directly linked from the Dashboard's **Recent Enquiries** card.

## Roles

| Role | Access |
| --- | --- |
| Super administrator | Creates and manages CMS accounts and roles. Has access to event operations, public content, bookings and CSV exports. |
| Event manager | Creates and publishes events, manages categories and tickets, reviews bookings and payments, exports attendee lists, and checks in tickets. |
| Content editor | Updates pages, globals, media, speakers and event categories. |
| Check-in staff | Opens the event check-in screen and records admission. |

## Maintain Mission content

Use **Pages** to edit About the Trust, Vision & Mission, Activities, Media & Digital Initiatives and Support Our Mission. Update the public site tagline in **Organisation**. The **Homepage** global controls the hero, its media platform links and its closing support prompt. Upload the approved Mission logo under **Branding** when the file is available.

Use **Announcements** to publish items on News & Updates. Enable the entry and set the optional publication window. Link to a CMS page, event page or approved external coverage.

The Support page accepts donation, volunteering and partnership enquiries through Contact Us. Bank instructions from the source brief await verification against the Trust’s official bank documents. The source did not include approved UPI details, an online donation account or an acknowledgement process.

## Publish an event

1. Create its event category and any speaker or guest records. Upload the featured image and thumbnail to Media. Use the bulk upload option for photo sets and add alt text and credits.
2. Create the event with a title, summary, description, start and end dates, venue, location and capacity. Enter Bengali text in the dedicated optional fields. Set the registration window using the venue's intended time and use the previewed IST display to verify dates.
3. The system generates the slug from the English title. Edit it before publishing if needed. Keep the same slug when revising a live event, so earlier links continue to work.
4. Create one or more Ticket Categories for the event. Set price in paise, category capacity and per-booking maximum. Enter zero for free registration. Enable the category for sale. The event-wide capacity also limits sales.
5. Publish the event. Use a draft for unpublished edits and publish that revision when ready. Use the lifecycle override for cancellations and exceptional scheduling. Archive completed or cancelled events to remove them from active listings while keeping the event page published.
6. In the Gallery array, choose Media records, add overrides for captions and alt text, drag photos into order and select featured images. Paste HTTPS YouTube watch, share or Shorts links into the Videos array. Publish the revision to update the event page and central gallery.

## Run registration

The admin dashboard shows upcoming events, issued and remaining capacity, pending transactions, revenue, payments requiring refund review, and check-ins. Filter Bookings by event, category or status and search by booking reference, email, name or phone. Open a booking for the original event details and registration answers.

The event dashboard provides event-level CSVs and a global export. Limit exports to authorised event operations and handle downloaded copies as attendee data.

A paid registration holds capacity briefly. Only a verified captured Razorpay payment can issue tickets. A late captured payment that cannot obtain capacity, or a captured amount that fails validation, appears under **Needs refund**. Review it using the order and payment IDs in the CMS and process any approved refund in the Razorpay dashboard. Keep a reconciliation record in the Trust’s payment operations.

## Admit a ticket holder

Sign in, open **QR check-in**, choose the correct event and select **Scan QR code**. Grant the browser camera access, scan the ticket, and select **Record check-in**. Manual entry accepts the QR payload beginning with `VJM1:`. The server shows the attendee name and ticket ID after recording admission and flags repeat scans. Check-in requires HTTPS outside localhost.

## Phase 2 editorial workflows

Under **Content**, manage Activities, Initiatives and News & Updates. Each collection accepts featured media, Bengali copy, public slugs and SEO fields. Use Preview in the editor while authenticated. Publishing makes the revision available on the public site and sitemap. For the Media Conclave Series, edit its Initiative record and the linked organisations. Use the event’s Speaker Contributions, Coverage and Updates fields for individually attributed material. Bulk-upload images in Media and attach them through the ordered event or activity gallery. Keep the media credit separate from the caption when appropriate.

Use **Homepage Sections** to control the order, titles, links and visibility of major blocks and select featured activities, events, articles, photos and videos. Use **Navigation** to edit main links, dropdowns and the Donate Now action. Review all listed draft conclaves and complete both dates, venue, location and capacity before publication. A historical event can remain closed by setting its lifecycle to Completed.

## Community and finance

Use **District Roadmap** for the proposal list. Verify venue descriptions before enabling public visibility. Confirm an actual booking record separately through Events. Verify and date **Impact Statistics** before showing them publicly. Under **Sponsorship Categories**, enabling **Enquiries Open** adds the category as a form choice. **Publicly Visible** separately displays the approved benefits. The dashboard links to partnership and volunteer records under Community.

Only super administrators can open **Donation Settings**, inspect donation records or download a donation CSV. Keep each payment method disabled until verified. For bank transfers verify account name, number, type, IFSC and branch address. For UPI verify the payee and ID before enabling the QR. Online checkout requires Razorpay approval, live configuration and a successful staging test. Confirmed Razorpay donations receive payment acknowledgements. Offline donations are handled through the Trust’s reconciliation process. Review the Needs Review status against the provider records.
