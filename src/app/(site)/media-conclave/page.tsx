import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Compass, Landmark, MapPin, Sparkles, Users, Youtube } from 'lucide-react'
import { BodyText, PageBanner } from '@/components/PublicSections'
import { EventCards } from '@/components/EventCards'
import { EventMedia } from '@/components/EventMedia'
import { MediaGallery } from '@/components/MediaGallery'
import { OrnamentalRule } from '@/components/Emblem'
import { getEvents, imageURL, safeHref, siteURL } from '@/lib/content'
import { contentMetadata, getEditorialEntry, getRoadmap, getStatistics } from '@/lib/editorial'
import { eventDate, eventState } from '@/lib/domain'
import { conclaveContent, corePhilosophy, missionMotto } from '@/lib/mission-content'

export async function generateMetadata() {
  const entry = await getEditorialEntry('initiatives', 'media-conclave')
  return entry
    ? contentMetadata('/media-conclave', entry)
    : {
        title: 'Media Conclave Series',
        description: conclaveContent.subhead,
        alternates: { canonical: '/media-conclave' },
      }
}

export default async function MediaConclavePage() {
  const [entry, roadmap, statistics, events] = await Promise.all([
    getEditorialEntry('initiatives', 'media-conclave'),
    getRoadmap(),
    getStatistics(),
    getEvents(),
  ])

  const related = events.filter(event =>
    typeof event.initiative === 'object'
      ? event.initiative?.slug === 'media-conclave'
      : !!entry && event.initiative === entry.id,
  )
  const previous = related.filter(event => eventState(event) === 'completed').reverse()
  const next = related.filter(event => !event.archived && ['upcoming', 'ongoing'].includes(eventState(event)))
  const picture = entry?.featuredImage
  const partners = entry?.organisations?.filter(partner => typeof partner === 'object' && partner._status === 'published') ?? []

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: entry?.title || conclaveContent.title,
    description: entry?.summary || conclaveContent.subhead,
    url: new URL('/media-conclave', siteURL).href,
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replaceAll('<', '\\u003c') }}
      />

      <PageBanner
        variant="maroon"
        title={entry?.title || conclaveContent.title}
        eyebrow={corePhilosophy}
        description={entry?.message || conclaveContent.coreMessage}
        trail={[{ label: 'Events & Conclaves', href: '/events' }]}
      >
        <p className="banner-lead" style={{ marginTop: 10, color: '#f3dec2' }}>
          {conclaveContent.subhead}
        </p>
        <div className="event-facts" style={{ marginTop: 22 }}>
          <span className="status-pill">
            <Landmark size={13} /> Inaugural Journey: {conclaveContent.inauguralVenue}
          </span>
          <span className="status-pill">
            <MapPin size={13} /> Proposed Across 13 Bengal Districts
          </span>
        </div>
        <div className="button-row" style={{ marginTop: 24 }}>
          <Link className="button button-gold" href="/partnerships">
            Partner With the Series <ArrowUpRight size={16} />
          </Link>
          <a className="button button-ghost" href="#previous">
            Journey So Far <ArrowRight size={16} />
          </a>
          <a className="button button-ghost" href="#districts">
            District Roadmap <ArrowRight size={16} />
          </a>
        </div>
      </PageBanner>

      {/* 1. Introduction & Three Defining Pillars */}
      <section className="section">
        <div className="wrap">
          {typeof picture === 'object' && picture?.url && (
            <img
              className="event-banner-image"
              src={imageURL(picture, 1280)}
              alt={picture.alt}
              width={1280}
              height={600}
            />
          )}

          <div className="event-grid" style={{ marginBottom: 42 }}>
            {conclaveContent.pillars.map((pillar, index) => (
              <article className="partner-card" key={pillar.title}>
                <span className="focus-index">0{index + 1}</span>
                <h3>{pillar.title}</h3>
                <p className="card-summary">{pillar.description}</p>
              </article>
            ))}
          </div>

          {/* 2. Concept Note & Swami Vivekananda Quote */}
          <div className="content-grid">
            <div>
              <p className="eyebrow">
                <span />
                Concept Note · Why This Conclave?
              </p>
              <h2 style={{ marginBottom: 16 }}>Owning &amp; Building Civilisational Narratives</h2>
              {entry?.body ? (
                <>
                  <BodyText data={entry.body} />
                  <BodyText data={entry.bengaliBody} bengali />
                </>
              ) : (
                <p className="prose-content">{conclaveContent.conceptNote}</p>
              )}

              <div className="quote-monument">
                <blockquote>“{conclaveContent.quote}”</blockquote>
                <cite>— {conclaveContent.quoteAttribution}</cite>
              </div>
            </div>

            <aside className="side-panel">
              <p className="eyebrow" style={{ marginBottom: 6 }}>
                <span />
                Vision &amp; Objectives
              </p>
              <h2>Three Strategic Aims</h2>
              <ul className="agenda">
                {conclaveContent.visionPillars.map(aim => (
                  <li key={aim.title}>
                    <strong>{aim.title}</strong>
                    <p style={{ fontSize: 14, color: 'var(--muted)', marginTop: 4 }}>{aim.description}</p>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </section>

      {/* 3. Year-Long Conclave Programme Plan */}
      <section className="section section-tinted">
        <div className="wrap">
          <div className="section-heading">
            <div className="section-heading-copy">
              <p className="eyebrow">
                <span />
                Year-Long Conclave Programme
              </p>
              <h2>Dialogue, Policy &amp; Empowerment</h2>
              <p>A continuous year-round framework uniting thought leaders, institutions, youth and communities.</p>
            </div>
          </div>
          <div className="grid-4">
            {conclaveContent.programmePlan.map((plan, index) => (
              <article className="partner-card" key={plan.title}>
                <span className="focus-index">0{index + 1}</span>
                <h3>{plan.title}</h3>
                <p className="card-summary">{plan.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. The Forces Behind the Conclave (Clear Organisational Distinction) */}
      <section className="section" id="forces">
        <div className="wrap">
          <div className="section-heading">
            <div className="section-heading-copy">
              <p className="eyebrow">
                <span />
                Presenters, Supporting Trust &amp; Digital Media
              </p>
              <h2>The Forces Behind the Conclave</h2>
              <p>
                Presented on the Vivek Jyoti Mission platform alongside its distinct digital news presenters and supporting
                women’s empowerment trust.
              </p>
            </div>
          </div>

          <div className="grid-2">
            {(partners.length ? partners : []).map(partner =>
              typeof partner === 'object' ? (
                <article className="partner-card" key={partner.id}>
                  <span className="partner-role-badge">{partner.relationship.replaceAll('-', ' ')}</span>
                  <h3>{partner.name}</h3>
                  <p className="card-summary">{partner.description}</p>
                  <div className="partner-actions">
                    {partner.website && (
                      <Link className="text-link" href={safeHref(partner.website)}>
                        Visit website <ArrowUpRight size={14} />
                      </Link>
                    )}
                    {partner.socialLinks?.map(link => {
                      const isYoutube = link.href.includes('youtube.com')
                      return (
                        <Link
                          className={isYoutube ? 'button button-outline' : 'text-link'}
                          style={isYoutube ? { minHeight: 34, padding: '6px 12px', fontSize: 12 } : undefined}
                          href={safeHref(link.href)}
                          key={link.href}
                        >
                          {isYoutube && <Youtube size={14} />}
                          {link.label} <ArrowUpRight size={13} />
                        </Link>
                      )
                    })}
                  </div>
                </article>
              ) : null,
            )}
          </div>
        </div>
      </section>

      {/* 5. Journey So Far & Previous Conclaves */}
      <section className="section section-tinted" id="previous">
        <div className="wrap">
          <div className="section-heading">
            <div className="section-heading-copy">
              <p className="eyebrow">
                <span />
                Journey So Far · Inaugural &amp; Second Editions
              </p>
              <h2>Previous Conclaves &amp; Speaker Contributions</h2>
              <p>
                Beginning from Swami Vivekananda’s Ancestral House at Simla Para, Kolkata, the series has convened monks,
                university scholars, physicians and thinkers.
              </p>
            </div>
          </div>

          {previous.length > 0 && (
            <div style={{ marginBottom: 32 }}>
              <EventCards events={previous} />
            </div>
          )}

          {conclaveContent.historicalEditions.map(edition => (
            <article className="conclave-edition-card" key={edition.slug}>
              <div className="conclave-edition-head">
                <div>
                  <p className="card-kicker">{edition.edition}</p>
                  <h3>{edition.theme}</h3>
                  {edition.bengaliTitle && (
                    <p className="card-bengali" lang="bn" style={{ marginTop: 4, fontSize: 16 }}>
                      {edition.bengaliTitle}
                    </p>
                  )}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                  <span className="status-pill">{edition.statusNote}</span>
                  {edition.gallery.length > 0 && (
                    <Link className="button button-outline" style={{ minHeight: 36, padding: '7px 13px', fontSize: 12 }} href={'/events/' + edition.slug}>
                      Open Event Archive ({edition.gallery.length} Photos) <ArrowUpRight size={13} />
                    </Link>
                  )}
                </div>
              </div>

              <p className="prose-content" style={{ maxWidth: '82ch' }}>{edition.summary}</p>

              {edition.speakers.length > 0 && (
                <div className="speaker-dossier-grid">
                  {edition.speakers.map(speaker => (
                    <div className="speaker-dossier" key={speaker.name}>
                      <strong>{speaker.name}</strong>
                      {speaker.designation && <span className="speaker-designation">{speaker.designation}</span>}
                      <p>{speaker.summary}</p>
                    </div>
                  ))}
                </div>
              )}

              {edition.gallery.length > 0 && (
                <div>
                  <p className="card-kicker" style={{ marginBottom: 10 }}>
                    Photographic Documentation · {edition.venue}, {edition.location}
                  </p>
                  <MediaGallery
                    photos={edition.gallery.slice(0, 6).map(item => ({
                      src: item.url,
                      full: item.url,
                      alt: item.alt,
                      caption: item.caption,
                      featured: item.featured,
                    }))}
                  />
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* 6. Upcoming Conclaves (when published) */}
      {!!next.length && (
        <section className="section">
          <div className="wrap">
            <div className="section-heading">
              <div className="section-heading-copy">
                <p className="eyebrow">
                  <span />
                  Open Programmes
                </p>
                <h2>Upcoming Conclaves</h2>
              </div>
            </div>
            <EventCards events={next} />
          </div>
        </section>
      )}

      {/* 7. District Conclave Roadmap */}
      <section className="section" id="districts">
        <div className="wrap">
          <div className="section-heading">
            <div className="section-heading-copy">
              <p className="eyebrow">
                <span />
                Bengal Heritage Route
              </p>
              <h2>Proposed District Conclave Roadmap</h2>
              <p>
                From the banks of the Ganga to historic temples, maths and monuments—proposed district editions undergo
                organiser and geographical verification prior to public scheduling.
              </p>
            </div>
          </div>

          {roadmap.length > 0 ? (
            <div className="roadmap-grid">
              {roadmap.map((stop, idx) => (
                <article className="roadmap-card" key={stop.id}>
                  {typeof stop.featuredImage === 'object' && stop.featuredImage?.url && (
                    <img
                      src={imageURL(stop.featuredImage, 560)}
                      alt={stop.featuredImage.alt}
                      loading="lazy"
                      width={560}
                      height={315}
                      style={{ marginBottom: 8 }}
                    />
                  )}
                  <div className="roadmap-card-top">
                    <span className="roadmap-step-num">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="status-pill">{stop.status.replaceAll('-', ' ')}</span>
                  </div>
                  <h3>{stop.district}</h3>
                  {stop.proposedVenue && <p className="roadmap-venue">{stop.proposedVenue}</p>}
                  {stop.locationDescription && <p className="card-summary">{stop.locationDescription}</p>}
                  {stop.status !== 'proposed' && stop.confirmedDate && (
                    <p className="event-meta">{eventDate(stop.confirmedDate)}</p>
                  )}
                  {stop.status !== 'proposed' &&
                    typeof stop.relatedEvent === 'object' &&
                    stop.relatedEvent?._status === 'published' && (
                      <Link className="card-link" href={'/events/' + stop.relatedEvent.slug}>
                        View confirmed event <ArrowRight size={14} />
                      </Link>
                    )}
                </article>
              ))}
            </div>
          ) : (
            <>
              <div className="notice" style={{ marginBottom: 26 }}>
                <strong>Organiser Review in Progress:</strong> All 13 proposed district stops are stored in the CMS
                District Roadmap collection as proposed drafts awaiting venue, date and geographical verification before
                individual public release.
              </div>
              <div className="journey-steps">
                {conclaveContent.journeyAhead.map(item => (
                  <article className="journey-step" key={item.step}>
                    <span className="journey-step-num">{item.step}</span>
                    <h3>{item.title}</h3>
                    <p className="card-summary" style={{ marginTop: 6 }}>{item.detail}</p>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* 8. Audience Profile, Digital + Physical Engagement & Verified Reach */}
      <section className="section section-tinted" id="audience">
        <div className="wrap">
          <div className="section-heading">
            <div className="section-heading-copy">
              <p className="eyebrow">
                <span />
                Audience &amp; Multi-Platform Engagement
              </p>
              <h2>Connecting With a Conscious India</h2>
              <p>
                Reaching scholars, students, spiritual communities, rural citizens and decision-makers through physical
                dialogues and year-round digital journalism.
              </p>
            </div>
          </div>

          {!!statistics.length && (
            <div className="stat-grid" style={{ marginBottom: 32 }}>
              {statistics.map(stat => (
                <article className="stat-card" key={stat.id}>
                  <p className="stat-value">
                    {stat.value}
                    {stat.unit && <span className="stat-unit">{stat.unit}</span>}
                  </p>
                  <h3>{stat.label}</h3>
                  <p className="event-meta" style={{ marginTop: 8 }}>
                    {stat.source} · {stat.measuredAt && eventDate(stat.measuredAt)}
                  </p>
                </article>
              ))}
            </div>
          )}

          <div className="content-grid">
            <div>
              <h3 style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Users size={20} color="var(--rust)" /> Core Audience Segments
              </h3>
              <div className="grid-2">
                {conclaveContent.audienceSegments.map(seg => (
                  <article className="partner-card" key={seg.title} style={{ padding: 18 }}>
                    <h4>{seg.title}</h4>
                    <p className="card-summary">{seg.description}</p>
                  </article>
                ))}
              </div>

              <div style={{ marginTop: 22 }}>
                <p className="card-kicker" style={{ marginBottom: 10 }}>Voices Within Our Community</p>
                <div className="chip-cloud">
                  {conclaveContent.communityVoices.map(voice => (
                    <span className="chip" key={voice}>{voice}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="side-panel">
              <p className="eyebrow" style={{ marginBottom: 6 }}>
                <span />
                Digital + Physical Formats
              </p>
              <h2>365-Day Media Ecosystem</h2>
              <ul className="agenda">
                {conclaveContent.digitalFormats.map(format => (
                  <li key={format.title}>
                    <strong>{format.title}</strong>
                    <p style={{ fontSize: 13.5, color: 'var(--muted)', marginTop: 3 }}>{format.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Initiative Gallery / Videos if uploaded */}
      {entry && (Boolean(entry.gallery?.length) || Boolean(entry.videos?.length)) && (
        <div className="wrap">
          <EventMedia event={entry} />
        </div>
      )}

      {/* 10. Sponsorship & Partnership Call to Action */}
      <section className="section">
        <div className="wrap">
          <OrnamentalRule label={missionMotto} />
          <div className="conclave-showcase" style={{ marginTop: 28 }}>
            <div className="conclave-showcase-grid">
              <div>
                <p className="eyebrow hero-eyebrow">
                  <span />
                  <Sparkles size={14} /> Sponsorship &amp; Institutional Partnerships
                </p>
                <h2>Become a Partner in a Movement of Ideas</h2>
                <p style={{ marginBottom: 14, fontSize: 17 }}>
                  “{conclaveContent.civilisationQuote}” — Align your organisation with Title, Presenting, Associate,
                  District or specialised sector partnerships across the Media Conclave Series.
                </p>
                <div className="button-row" style={{ marginTop: 22 }}>
                  <Link className="button button-gold" href="/partnerships">
                    Explore Sponsorship Categories <ArrowRight size={16} />
                  </Link>
                  <a className="button button-ghost" href="mailto:vivekjyoticommunications@gmail.com">
                    vivekjyoticommunications@gmail.com
                  </a>
                </div>
              </div>
              <div className="conclave-meta-box">
                <div className="conclave-meta-item">
                  <small>Primary Tiers</small>
                  <strong>Title · Presenting · Associate · District Partner</strong>
                </div>
                <div className="conclave-meta-item">
                  <small>Specialised Associations</small>
                  <strong>Education · Healthcare · Technology · CSR · Media &amp; More</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
