import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowUpRight, CalendarDays, Clock, MapPin, Share2 } from 'lucide-react'
import { BodyText, PageBanner } from '@/components/PublicSections'
import { EventMedia } from '@/components/EventMedia'
import { availability } from '@/lib/bookings'
import { getEvent, getSettings, imageURL, safeHref, siteURL, trustName } from '@/lib/content'
import { eventDate, eventState, eventTime, money } from '@/lib/domain'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ preview?: string }> }

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const preview = (await searchParams).preview === '1'
  const event = await getEvent((await params).slug, preview)
  if (!event) return {}
  const title = event.seo?.title || event.title
  const description = event.seo?.description || event.summary || undefined
  const path = '/events/' + event.slug
  const { shareImage } = await getSettings()
  const image = event.seo?.image ?? event.banner ?? event.thumbnail ?? shareImage
  const images = [{ url: new URL(imageURL(image, 1200) || '/images/share.jpg', siteURL).href, alt: image?.alt || event.title }]
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', url: path, title, description, images },
    twitter: { card: 'summary_large_image', title, description, images },
    robots: event.demonstration || preview ? { index: false, follow: true } : undefined,
  }
}

export default async function EventPage({ params, searchParams }: Props) {
  const preview = (await searchParams).preview === '1'
  const event = await getEvent((await params).slug, preview)
  if (!event) notFound()
  const status = eventState({ ...event, published: event._status === 'published' })
  const ticketing = event.previewOnly || preview ? null : await availability(event.id)
  const tickets = ticketing?.categories ?? []
  const live = ticketing?.state === 'open' && tickets.some(ticket => ticket.remaining > 0)
  const share = new URL('/events/' + event.slug, siteURL).toString()
  const banner = event.banner ?? event.thumbnail

  const json = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title,
    description: event.summary,
    startDate: event.startAt,
    endDate: event.endAt,
    url: share,
    image: banner?.url ? [new URL(banner.url, siteURL).href] : undefined,
    eventStatus: status === 'cancelled' ? 'https://schema.org/EventCancelled' : 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: { '@type': 'Place', name: event.venue, address: { '@type': 'PostalAddress', streetAddress: event.location } },
    organizer: { '@type': 'Organization', name: event.organiser || trustName, url: siteURL },
    offers: tickets.map(ticket => ({
      '@type': 'Offer',
      name: ticket.name,
      priceCurrency: 'INR',
      price: ticket.price / 100,
      availability: ticket.remaining ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
      url: share + '/book',
      validFrom: event.registrationOpens || undefined,
    })),
  }

  return (
    <>
      {!event.demonstration && !preview && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replaceAll('<', '\\u003c') }}
        />
      )}

      <PageBanner
        title={event.title}
        bengaliTitle={event.bengaliTitle}
        description={event.summary}
        eyebrow={preview ? 'Private CMS preview' : event.categoryName || 'Programme & Conclave'}
        trail={[{ label: 'Events & Conclaves', href: '/events' }]}
      >
        <div className="event-facts">
          <span className="status-pill">{status}</span>
          {event.demonstration && <span className="status-pill">Demonstration event</span>}
          {event.startAt && event.endAt && (
            <span className="event-meta">
              <CalendarDays size={16} />
              {eventDate(event.startAt)}
              {eventDate(event.endAt) !== eventDate(event.startAt) && ' – ' + eventDate(event.endAt)}
            </span>
          )}
          {event.startAt && event.endAt && (
            <span className="event-meta">
              <Clock size={16} />
              {event.timings || eventTime(event.startAt) + ' – ' + eventTime(event.endAt) + ' IST'}
            </span>
          )}
          {(event.venue || event.location) && (
            <span className="event-meta">
              <MapPin size={16} />
              {[event.venue, event.location].filter(Boolean).join(', ')}
            </span>
          )}
        </div>
      </PageBanner>

      <div className="section wrap content-grid">
        <div>
          {banner?.url && (
            <figure style={{ margin: '0 0 28px' }}>
              <img
                className="event-banner-image"
                style={{ marginBottom: 0 }}
                src={imageURL(banner, 1400)}
                alt={banner.alt || ''}
                width={1400}
                height={615}
              />
            </figure>
          )}

          <article className="event-details" style={{ marginTop: 0 }}>
            <div>
              <h2>About the Programme</h2>
              {event.description ? <BodyText data={event.description} /> : <p className="prose-content">{event.summary}</p>}
              {(event.bengaliSummary || event.bengaliDescription) && (
                <div lang="bn" style={{ marginTop: 18 }}>
                  {event.bengaliSummary && <p className="prose-content">{event.bengaliSummary}</p>}
                  <BodyText data={event.bengaliDescription} bengali />
                </div>
              )}
            </div>

            {event.agenda?.length ? (
              <section>
                <h3>Programme Schedule</h3>
                <ul className="agenda">
                  {event.agenda.map(item => (
                    <li key={item.id}>
                      <strong>
                        {item.time && item.time + ' · '}
                        {item.title}
                      </strong>
                      {item.details && <p style={{ color: 'var(--muted)', fontSize: 14.5, marginTop: 4 }}>{item.details}</p>}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {!!event.speakerContributions?.length ? (
              <section>
                <h3>Speakers &amp; Deliberations</h3>
                <div className="speaker-dossier-grid" style={{ marginTop: 14 }}>
                  {event.speakerContributions.map(
                    entry =>
                      typeof entry.speaker === 'object' && (
                        <div className="speaker-dossier" key={entry.id}>
                          <strong>{entry.speaker.name}</strong>
                          {(entry.designation || entry.speaker.designation) && (
                            <span className="speaker-designation">{entry.designation || entry.speaker.designation}</span>
                          )}
                          <BodyText data={entry.contribution} />
                        </div>
                      ),
                  )}
                </div>
              </section>
            ) : (
              event.speakers?.some(speaker => typeof speaker === 'object') && (
                <section>
                  <h3>Speakers &amp; Distinguished Guests</h3>
                  <div className="speaker-dossier-grid" style={{ marginTop: 14 }}>
                    {event.speakers.map(
                      speaker =>
                        typeof speaker === 'object' && (
                          <div className="speaker-dossier" key={speaker.id}>
                            {typeof speaker.portrait === 'object' && speaker.portrait?.url && (
                              <img
                                src={imageURL(speaker.portrait, 160)}
                                alt={speaker.portrait.alt || ''}
                                width={72}
                                height={72}
                                loading="lazy"
                                style={{ borderRadius: '50%', marginBottom: 6 }}
                              />
                            )}
                            <strong>{speaker.name}</strong>
                            {speaker.designation && <span className="speaker-designation">{speaker.designation}</span>}
                            <BodyText data={speaker.biography} />
                          </div>
                        ),
                    )}
                  </div>
                </section>
              )
            )}

            {!!event.coverage?.length && (
              <section>
                <h3>Press &amp; Media Coverage</h3>
                <ul className="agenda">
                  {event.coverage.map(
                    item =>
                      safeHref(item.url, '') && (
                        <li key={item.id}>
                          <Link className="text-link" href={safeHref(item.url)}>
                            {item.title} <ArrowUpRight size={14} />
                          </Link>
                        </li>
                      ),
                  )}
                </ul>
              </section>
            )}

            {!!event.updates?.length && (
              <section>
                <h3>Programme Updates</h3>
                <ul className="agenda">
                  {event.updates.map(item => (
                    <li key={item.id}>
                      <strong>{item.title}</strong>
                      {item.date && <p className="event-meta">{eventDate(item.date)}</p>}
                      <p style={{ color: 'var(--muted)', marginTop: 4 }}>{item.summary}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {event.supportingOrganisations?.some(item => typeof item === 'object' && item._status === 'published') && (
              <section>
                <h3>Associated Organisations</h3>
                <ul className="agenda">
                  {event.supportingOrganisations.map(
                    item =>
                      typeof item === 'object' &&
                      item._status === 'published' && (
                        <li key={item.id}>
                          <strong>{item.name}</strong> · <span style={{ textTransform: 'capitalize' }}>{item.relationship.replaceAll('-', ' ')}</span>
                        </li>
                      ),
                  )}
                </ul>
              </section>
            )}

            {event.organiser && (
              <p className="notice">
                <strong>Organised by:</strong> {event.organiser}
              </p>
            )}

            {event.postEventReport && (
              <section>
                <h3>Post-Event Report</h3>
                <BodyText data={event.postEventReport} />
              </section>
            )}

            {event.mapsEmbed && (
              <section>
                <h3>Venue Location</h3>
                <iframe className="map" title={'Map of ' + event.venue} src={event.mapsEmbed} loading="lazy" allowFullScreen />
              </section>
            )}
          </article>

          <EventMedia event={event} />
        </div>

        <aside className="side-panel sticky">
          <p className="eyebrow" style={{ marginBottom: 4 }}>
            <span />
            Attendance
          </p>
          <h2>Registration</h2>
          {preview ? (
            <p>Online registration is disabled while viewing a private CMS preview.</p>
          ) : event.previewOnly ? (
            <p>This sample programme is displayed for layout preview. Live booking activates once published in Payload CMS.</p>
          ) : (
            <p>
              {live
                ? 'Select your ticket category and complete registration online.'
                : ticketing?.state === 'opens-later' && event.registrationOpens
                  ? 'Registration opens ' + eventDate(event.registrationOpens) + ' at ' + eventTime(event.registrationOpens) + ' IST.'
                  : ticketing?.state === 'open' && tickets.length
                    ? 'All ticket categories for this programme are currently full.'
                    : 'Registration for this programme is closed.'}
            </p>
          )}

          {tickets.length > 0 && (
            <ul className="agenda" style={{ marginBottom: 18 }}>
              {tickets.map(ticket => (
                <li key={ticket.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                    <strong>{ticket.name}</strong>
                    <span>{ticket.price ? money(ticket.price) : 'Free'}</span>
                  </div>
                  {live && <p style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 3 }}>{ticket.remaining} places remaining</p>}
                </li>
              ))}
            </ul>
          )}

          {live && (
            <Link href={'/events/' + event.slug + '/book'} className="button button-primary">
              Book Tickets <ArrowUpRight size={16} />
            </Link>
          )}

          {!preview && (
            <div style={{ marginTop: 22, paddingTop: 16, borderTop: '1px solid var(--line)' }}>
              <p className="card-kicker" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                <Share2 size={13} /> Share This Programme
              </p>
              <div className="share-links">
                <a
                  className="text-link"
                  href={'https://api.whatsapp.com/send?text=' + encodeURIComponent(event.title + ' ' + share)}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp <ArrowUpRight size={13} />
                </a>
                <a
                  className="text-link"
                  href={'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(share)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Facebook <ArrowUpRight size={13} />
                </a>
                <a
                  className="text-link"
                  href={'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(share)}
                  target="_blank"
                  rel="noreferrer"
                >
                  LinkedIn <ArrowUpRight size={13} />
                </a>
              </div>
            </div>
          )}
        </aside>
      </div>
    </>
  )
}
