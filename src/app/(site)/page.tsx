import Link from 'next/link'
import { ArrowDown, ArrowRight, ArrowUpRight, Compass, HandHeart, Images, Youtube } from 'lucide-react'
import { EventCards } from '@/components/EventCards'
import { Fragment, type ReactNode } from 'react'
import { EditorialCards } from '@/components/EditorialCards'
import { EventMedia } from '@/components/EventMedia'
import { ConclavePhotoCarousel } from '@/components/MediaGallery'
import { getEditorial, getHomeSections, getPartners, getStatistics } from '@/lib/editorial'
import type { HomepageSection } from '@/payload-types'
import { getAnnouncements, getEvents, getSettings, imageURL, safeHref, siteURL, stock } from '@/lib/content'
import { eventDate, eventState } from '@/lib/domain'
import { conclaveContent, coverageTopics, reasonsToStand } from '@/lib/mission-content'

export const metadata = { alternates: { canonical: '/' } }

export default async function Home() {
  const [
    { home, organisation, heroImage, aboutImage },
    events,
    settings,
    activities,
    initiatives,
    articles,
    partners,
    impact,
    announcements,
  ] = await Promise.all([
    getSettings(),
    getEvents(),
    getHomeSections(),
    getEditorial('activities'),
    getEditorial('initiatives'),
    getEditorial('articles', 12),
    getPartners(),
    getStatistics(),
    getAnnouncements(4),
  ])

  const prioritized = (settings?.featuredEvents ?? []).flatMap(ref => {
    const event = events.find(item => item.id === (typeof ref === 'object' ? ref.id : ref))
    return event ? [event] : []
  })
  const available = [...new Map([...prioritized, ...events].map(event => [event.id, event])).values()]
  const past = events.filter(event => eventState(event) === 'completed').reverse()
  const latestCompleted = available.find(event => event.slug === 'media-conclave-bharat-sabha-farmers-edition') ?? past[0]
  const upcoming = available.filter(event => !event.archived && ['upcoming', 'ongoing'].includes(eventState(event)) && event.slug !== 'bharat-seva-conclave').slice(0, 3)
  const spotlightEvents = upcoming.length ? upcoming : latestCompleted ? [latestCompleted] : []
  const previous = available.filter(event => eventState(event) === 'completed' && !event.demonstration && !!event.initiative && event.slug !== latestCompleted?.slug).slice(0, 3)

  const initiative =
    typeof settings?.featuredInitiative === 'object' && settings.featuredInitiative?._status === 'published'
      ? settings.featuredInitiative
      : initiatives.find(item => item.slug === 'media-conclave')

  const selectedActivities = settings?.focusActivities?.length
    ? settings.focusActivities.flatMap(ref => {
        const activity = activities.find(item => item.id === (typeof ref === 'object' ? ref.id : ref))
        return activity ? [activity] : []
      })
    : activities.slice(0, 5)

  const selectedArticles = settings?.featuredArticles?.length
    ? settings.featuredArticles.flatMap(ref => {
        const article = articles.find(item => item.id === (typeof ref === 'object' ? ref.id : ref))
        return article ? [article] : []
      })
    : articles.slice(0, 3)

  const carouselPhotos = [
    ...conclaveContent.historicalEditions[0].gallery.slice(0, 6).map(item => ({
      src: item.url,
      full: item.url,
      alt: item.alt,
      caption: item.caption,
      edition: '1st Conclave · Simla Para',
    })),
    ...conclaveContent.historicalEditions[1].gallery.map(item => ({
      src: item.url,
      full: item.url,
      alt: item.alt,
      caption: item.caption,
      edition: '2nd Conclave · Mayer Katha',
    })),
    ...conclaveContent.historicalEditions[2].gallery.slice(0, 6).map(item => ({
      src: item.url,
      full: item.url,
      alt: item.alt,
      caption: item.caption,
      edition: '3rd Conclave · Bharat Sabha Hall',
    })),
  ]
  const carouselEditions = ['1st Conclave · Simla Para', '2nd Conclave · Mayer Katha', '3rd Conclave · Bharat Sabha Hall']

  const featuredMedia = settings?.gallery?.length || settings?.videos?.length
  const about = aboutImage ?? stock.ceremony

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: organisation.name,
    alternateName: organisation.bengaliName,
    url: siteURL,
    description: organisation.description,
    email: organisation.email || undefined,
    telephone: organisation.phone || undefined,
    address: organisation.address || undefined,
  }

  type Section = NonNullable<HomepageSection['sections']>[number]['section']
  const defaultOrder: Section[] = [
    'introduction',
    'focus',
    'conclave',
    'upcoming',
    'archive',
    'gallery',
    'impact',
    'platforms',
    'news',
    'support',
  ]
  const sectionSettings = new Map(settings?.sections?.map(item => [item.section, item]))
  const order = [...new Set([...(settings?.sections?.map(item => item.section) ?? []), ...defaultOrder])]

  function section(
    key: Section,
    eyebrowText: string,
    title: string,
    body: ReactNode,
    extra?: ReactNode,
    description?: string,
    tinted = false,
  ) {
    const options = sectionSettings.get(key)
    const action =
      options?.linkLabel && options.linkHref ? (
        <Link className="button button-outline" href={safeHref(options.linkHref)}>
          {options.linkLabel} <ArrowUpRight size={15} />
        </Link>
      ) : (
        extra
      )
    return (
      <section className={'section' + (tinted ? ' section-tinted' : '')} id={key}>
        <div className="wrap">
          <div className="section-heading">
            <div className="section-heading-copy">
              <p className="eyebrow">
                <span />
                {eyebrowText}
              </p>
              <h2>{options?.heading || title}</h2>
              {(options?.description || description) && <p>{options?.description || description}</p>}
            </div>
            {action}
          </div>
          {body}
        </div>
      </section>
    )
  }

  const blocks: Record<Section, ReactNode> = {
    introduction: (
      <section className="section section-tinted" id="introduction">
        <div className="wrap about-section">
          <figure className="about-photo">
            <img src={imageURL(about, 1100)} alt={about.alt || ''} loading="lazy" width={950} height={630} />
            <figcaption>
              <span>Education • Empowerment • Service</span>
            </figcaption>
          </figure>
          <div>
            <p className="eyebrow">
              <span />
              Vivek Jyoti Mission Public Charitable Trust
            </p>
            <h2>{sectionSettings.get('introduction')?.heading || home.aboutTitle}</h2>
            <p className="about-lead">{sectionSettings.get('introduction')?.description || home.aboutDescription}</p>
            <div className="pillar-trio" aria-label="Guiding principles">
              <span className="pillar-chip">Education</span>
              <span className="pillar-chip">Empowerment</span>
              <span className="pillar-chip">Service</span>
            </div>
            <div className="principles">
              <div>
                <Compass />
                <h3>{home.visionTitle}</h3>
                <p>{home.vision}</p>
              </div>
              <div>
                <HandHeart />
                <h3>{home.missionTitle}</h3>
                <p>{home.mission}</p>
              </div>
            </div>
            <div className="button-row">
              <Link className="button button-primary" href="/about">
                About the Trust <ArrowRight size={16} />
              </Link>
              <Link className="button button-outline" href="/vision-mission">
                Vision &amp; Mission <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    ),

    focus: selectedActivities.length
      ? section(
          'focus',
          'Five Pillars of Action',
          'Our Key Focus Areas',
          <EditorialCards entries={selectedActivities} base="/activities" />,
          <Link className="button button-outline" href="/activities">
            Explore all activities <ArrowUpRight size={15} />
          </Link>,
          'Rooted in Indian heritage, character-building education, thoughtful dialogue and sustainable rural upliftment.',
        )
      : null,

    conclave: initiative ? (
      <section className="section section-tinted" id="conclave">
        <div className="wrap">
          <div className="conclave-showcase">
            <div className="conclave-showcase-grid">
              <div>
                <p className="eyebrow hero-eyebrow">
                  <span />
                  Flagship Year-Long Programme · Spirituality • Nationalism • Service
                </p>
                <h2>{sectionSettings.get('conclave')?.heading || initiative.title}</h2>
                <p className="conclave-core-motto">{initiative.message || conclaveContent.coreMessage}</p>
                <p className="prose-content" style={{ color: '#ecd8be', marginBottom: 22 }}>
                  {sectionSettings.get('conclave')?.description || initiative.summary}
                </p>
                <div className="button-row">
                  <Link
                    className="button button-gold"
                    href={initiative.slug === 'media-conclave' ? '/media-conclave' : '/initiatives/' + initiative.slug}
                  >
                    Explore the Conclave Series <ArrowUpRight size={16} />
                  </Link>
                  <Link className="button button-ghost" href="/partnerships">
                    Sponsorship &amp; Partnerships <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
              <div className="conclave-meta-box">
                <div className="conclave-meta-item">
                  <small>Inaugural Journey Begins From</small>
                  <strong>Swami Vivekananda’s Ancestral House, Simla Para, Kolkata</strong>
                </div>
                <div className="conclave-meta-item">
                  <small>Proposed Bengal Journey</small>
                  <strong>13 Districts · Sacred &amp; Historic Centres</strong>
                </div>
                <div className="conclave-meta-item">
                  <small>Presented &amp; Supported By</small>
                  <strong>pranamtvbharat.com · democraticindians.in · Aroheeni</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    ) : null,

    upcoming: section(
      'upcoming',
      'Latest Completed Edition',
      home.eventsTitle,
      <EventCards events={spotlightEvents} />,
      <Link className="button button-outline" href="/events">
        Full event calendar <ArrowUpRight size={15} />
      </Link>,
      home.eventsDescription,
    ),

    archive: previous.length
      ? section(
          'archive',
          'Conclave Archive',
          'Previous Conclaves',
          <>
            <EventCards events={previous} />
            <div style={{ marginTop: 40 }}>
              <ConclavePhotoCarousel photos={carouselPhotos} editions={carouselEditions} />
            </div>
          </>,
          <Link className="button button-outline" href="/media-conclave#previous">
            Explore Conclave history <ArrowRight size={15} />
          </Link>,
          'Verified symposia, recorded deliberations and interactive photographic highlights from the Media Conclave Series.',
          true,
        )
      : section(
          'archive',
          'Journey So Far · Brochure Record',
          'Highlights from Early Conclaves',
          <div className="grid-2">
            {conclaveContent.historicalEditions.map(edition => (
              <article className="partner-card" key={edition.edition}>
                <span className="partner-role-badge">{edition.edition}</span>
                <h3>{edition.theme}</h3>
                <p className="card-summary">
                  Featuring {edition.speakers.map(s => s.name).join(', ')}.
                </p>
                <div className="partner-actions">
                  <Link className="text-link" href="/media-conclave#previous">
                    Read speaker contributions <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>,
          <Link className="button button-outline" href="/media-conclave#previous">
            Full Conclave Dossier <ArrowUpRight size={15} />
          </Link>,
          'Two foundational deliberations documented in the Media Conclave Series brochure.',
          true,
        ),

    gallery:
      featuredMedia || carouselPhotos.length
        ? section(
            'gallery',
            'Visual Archive',
            home.galleryTitle,
            featuredMedia ? (
              <EventMedia event={{ id: 0, title: home.galleryTitle, gallery: settings?.gallery, videos: settings?.videos }} groupKey="home" />
            ) : (
              <ConclavePhotoCarousel photos={carouselPhotos} />
            ),
            <Link className="button button-outline" href="/gallery">
              Open Media Gallery <Images size={16} />
            </Link>,
            home.galleryDescription,
          )
        : null,

    impact: impact.length
      ? section(
          'impact',
          'Verified Institutional Reach',
          'Organisational Reach & Impact',
          <div className="stat-grid">
            {impact.map(item => (
              <article className="stat-card" key={item.id}>
                <p className="stat-value">
                  {item.value}
                  {item.unit && <span className="stat-unit">{item.unit}</span>}
                </p>
                <h3>{item.label}</h3>
                <p className="event-meta" style={{ marginTop: 8 }}>
                  {item.source}
                  {item.measuredAt ? ` · Verified ${eventDate(item.measuredAt)}` : ''}
                </p>
              </article>
            ))}
          </div>,
          undefined,
          'Independently verified and dated reach metrics published by the Trust.',
          true,
        )
      : null,

    platforms: partners.length
      ? section(
          'platforms',
          'Associated Ecosystem',
          'Digital Media Platforms & Supporting Organisations',
          <div className="grid-2">
            {partners.map(partner => (
              <article className="partner-card" key={partner.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <span className="partner-role-badge">{partner.relationship.replaceAll('-', ' ')}</span>
                  {typeof partner.logo === 'object' && partner.logo?.url && (
                    <img src={imageURL(partner.logo, 200)} alt={partner.logo.alt || ''} loading="lazy" width={96} height={48} />
                  )}
                </div>
                <h3>{partner.name}</h3>
                <p className="card-summary">{partner.description}</p>
                <div className="partner-actions">
                  {partner.website && (
                    <Link className="text-link" href={safeHref(partner.website, '/media')}>
                      Visit platform <ArrowUpRight size={14} />
                    </Link>
                  )}
                  {partner.socialLinks?.map(link => {
                    const isYoutube = link.href.includes('youtube.com')
                    return (
                      <Link
                        key={link.href}
                        className={isYoutube ? 'button button-outline' : 'text-link'}
                        style={isYoutube ? { minHeight: 34, padding: '6px 12px', fontSize: 12 } : undefined}
                        href={safeHref(link.href)}
                      >
                        {isYoutube && <Youtube size={14} />}
                        {link.label} <ArrowUpRight size={13} />
                      </Link>
                    )
                  })}
                </div>
              </article>
            ))}
          </div>,
          <Link className="button button-outline" href="/media">
            Media initiatives <ArrowUpRight size={15} />
          </Link>,
          'Presenters, digital broadcast channels and supporting trusts collaborating on civic and cultural awareness.',
        )
      : null,

    news:
      selectedArticles.length || announcements.length
        ? section(
            'news',
            'Dispatches & Notices',
            'Latest News & Announcements',
            <>
              {selectedArticles.length > 0 && <EditorialCards entries={selectedArticles} base="/news" />}
              {announcements.length > 0 && (
                <ul className="news-list" style={{ marginTop: selectedArticles.length ? 22 : 0 }}>
                  {announcements.map(item => (
                    <li key={item.id}>
                      <Link className="text-link" href={safeHref(item.link, '/news')}>
                        {item.title} <ArrowUpRight size={14} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </>,
            <Link className="button button-outline" href="/news">
              All news &amp; updates <ArrowRight size={15} />
            </Link>,
            undefined,
            true,
          )
        : null,

    support: (
      <>
        <section className="section section-tinted">
          <div className="wrap">
            <div className="section-heading">
              <div className="section-heading-copy">
                <p className="eyebrow">
                  <span />
                  Why Stand With Vivek Jyoti Mission
                </p>
                <h2>Your Support Nurtures a More Conscious Society</h2>
                <p>Four enduring commitments that guide every educational, cultural and social initiative of the Trust.</p>
              </div>
              <Link className="button button-primary" href="/donate">
                Support &amp; Donate <ArrowUpRight size={15} />
              </Link>
            </div>
            <div className="grid-4">
              {reasonsToStand.map((reason, idx) => (
                <article className="partner-card" key={reason.title}>
                  <span className="focus-index">0{idx + 1}</span>
                  <h3>{reason.title}</h3>
                  <p className="card-summary">{reason.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="cta-band" id="support">
          <div className="wrap cta-inner">
            <div>
              <p className="eyebrow hero-eyebrow" style={{ marginBottom: 8 }}>
                <span />
                Education • Empowerment • Service
              </p>
              <h2>{sectionSettings.get('support')?.heading || home.ctaTitle}</h2>
              <p>{sectionSettings.get('support')?.description || home.ctaDescription}</p>
            </div>
            <div className="button-row">
              <Link className="button button-gold" href="/donate">
                Donate Today <ArrowUpRight size={16} />
              </Link>
              <Link className="button button-ghost" href={safeHref(settings?.partnerHref, '/partnerships')}>
                {settings?.partnerLabel || 'Sponsorship & Partnerships'} <ArrowUpRight size={16} />
              </Link>
              <Link className="button button-ghost" href="/volunteer">
                Volunteer <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      </>
    ),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replaceAll('<', '\\u003c') }}
      />
      <section className="hero-poster-band" aria-label="Vivek Jyoti Mission Public Charitable Trust — Building Narratives for a More Enlightened, Compassionate and Progressive Society">
        <div className="hero-poster-wrap">
          <img
            src="/images/homepage-header-banner.webp"
            alt="Vivek Jyoti Mission Public Charitable Trust — Education, Empowerment, Service. Building Narratives for a More Enlightened, Compassionate and Progressive Society. Our Key Focus Areas: Literacy Initiatives, Education, Thought Conclaves, Societal Transformation, Rishi Krishi Parampara To Scientific Farming."
            className="hero-poster-img"
            width={3840}
            height={2302}
            fetchPriority="high"
          />
        </div>
        <div className="hero-bottom">
          <div className="wrap hero-bottom-inner">
            <a
              href={sectionSettings.get('introduction')?.hidden ? '#focus' : '#introduction'}
              className="hero-scroll"
            >
              <ArrowDown size={14} /> {home.heroStatement}
            </a>
            <div className="hero-topics" aria-label="Editorial focus topics">
              {coverageTopics.map(topic => (
                <span key={topic}>{topic}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {order.map(key =>
        !sectionSettings.get(key)?.hidden && blocks[key] ? <Fragment key={key}>{blocks[key]}</Fragment> : null,
      )}
    </>
  )
}
