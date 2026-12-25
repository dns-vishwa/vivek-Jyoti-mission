import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, ArrowUpRight, CalendarDays, User } from 'lucide-react'
import { EventMedia } from '@/components/EventMedia'
import { BodyText, PageBanner } from '@/components/PublicSections'
import { FocusIcon } from '@/components/Emblem'
import { contentMetadata, editorialSlugs, getEditorial, getEditorialEntry, type EditorialSection } from '@/lib/editorial'
import { imageURL, safeHref, siteURL } from '@/lib/content'
import { eventDate } from '@/lib/domain'

type Props = { params: Promise<{ page: string; slug: string }>; searchParams: Promise<{ preview?: string }> }

async function load({ params, searchParams }: Props) {
  const [{ page, slug }, query] = await Promise.all([params, searchParams])
  if (!Object.hasOwn(editorialSlugs, page)) notFound()
  const section = page as EditorialSection
  if (section === 'initiatives' && slug === 'media-conclave' && query.preview !== '1') {
    const { redirect } = await import('next/navigation')
    redirect('/media-conclave')
  }
  const preview = query.preview === '1'
  const entry = await getEditorialEntry(editorialSlugs[section], slug, preview)
  return { section, slug, entry, preview }
}

export async function generateMetadata(props: Props) {
  const { section, slug, entry, preview } = await load(props)
  return contentMetadata('/' + section + '/' + slug, entry, preview)
}

const sectionLabels: Record<EditorialSection, { label: string; href: string }> = {
  activities: { label: 'Our Activities', href: '/activities' },
  news: { label: 'News & Updates', href: '/news' },
  initiatives: { label: 'Initiatives', href: '/activities' },
}

export default async function EditorialPage(props: Props) {
  const { section, slug, entry, preview } = await load(props)
  if (!entry) notFound()

  const photo = typeof entry.featuredImage === 'object' ? entry.featuredImage : null
  const relatedEvents =
    'relatedEvents' in entry
      ? entry.relatedEvents
      : 'featuredEvents' in entry
        ? entry.featuredEvents
        : 'relatedEvent' in entry && entry.relatedEvent
          ? [entry.relatedEvent]
          : []
  const relatedNews = 'relatedNews' in entry ? entry.relatedNews : []
  const peerActivities = section === 'activities' ? (await getEditorial('activities')).filter(a => a.slug !== slug) : []
  const categoryLabel =
    'category' in entry && entry.category ? entry.category.replaceAll('-', ' ') : sectionLabels[section].label

  const schema = {
    '@context': 'https://schema.org',
    '@type': section === 'news' ? 'NewsArticle' : 'WebPage',
    name: entry.title,
    headline: section === 'news' ? entry.title : undefined,
    description: entry.summary,
    url: new URL('/' + section + '/' + slug, siteURL).href,
    image: photo?.url ? new URL(photo.url, siteURL).href : undefined,
    datePublished: 'publicationDate' in entry ? entry.publicationDate : undefined,
  }

  return (
    <>
      {!preview && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replaceAll('<', '\\u003c') }}
        />
      )}

      <PageBanner
        title={entry.title}
        bengaliTitle={entry.bengaliTitle}
        description={entry.summary}
        eyebrow={preview ? 'Private CMS preview' : categoryLabel}
        trail={[sectionLabels[section]]}
      >
        {'publicationDate' in entry && (entry.publicationDate || entry.author) && (
          <div className="event-facts">
            {entry.publicationDate && (
              <span className="event-meta">
                <CalendarDays size={15} /> {eventDate(entry.publicationDate)}
              </span>
            )}
            {entry.author && (
              <span className="event-meta">
                <User size={15} /> {entry.author}
              </span>
            )}
          </div>
        )}
      </PageBanner>

      <div className="wrap section content-grid">
        <div>
          {photo?.url && (
            <img
              className="event-banner-image"
              src={imageURL(photo, 1200)}
              alt={photo.alt}
              width={1200}
              height={620}
            />
          )}

          {section === 'activities' && !photo?.url && (
            <div style={{ marginBottom: 22 }}>
              <span className="focus-icon-box" style={{ width: 56, height: 56 }}>
                <FocusIcon slug={entry.slug} />
              </span>
            </div>
          )}

          <BodyText data={entry.body} />
          <BodyText data={entry.bengaliBody} bengali />

          {'externalSource' in entry && safeHref(entry.externalSource, '') && (
            <p style={{ marginTop: 20 }}>
              <Link className="button button-outline" href={safeHref(entry.externalSource)}>
                Read original external coverage <ArrowUpRight size={15} />
              </Link>
            </p>
          )}

          {relatedEvents?.some(event => typeof event === 'object' && event._status === 'published' && !event.demonstration) && (
            <section className="event-details">
              <h2>Related Events &amp; Programmes</h2>
              <ul className="agenda">
                {relatedEvents.map(
                  event =>
                    typeof event === 'object' &&
                    event._status === 'published' &&
                    !event.demonstration && (
                      <li key={event.id}>
                        <Link className="text-link" href={'/events/' + event.slug}>
                          {event.title} <ArrowRight size={14} />
                        </Link>
                      </li>
                    ),
                )}
              </ul>
            </section>
          )}

          {relatedNews?.some(article => typeof article === 'object' && article._status === 'published') && (
            <section className="event-details">
              <h2>Related Dispatches</h2>
              <ul className="agenda">
                {relatedNews.map(
                  article =>
                    typeof article === 'object' &&
                    article._status === 'published' && (
                      <li key={article.id}>
                        <Link className="text-link" href={'/news/' + article.slug}>
                          {article.title} <ArrowRight size={14} />
                        </Link>
                      </li>
                    ),
                )}
              </ul>
            </section>
          )}

          <EventMedia event={entry} />
        </div>

        <aside className="side-panel sticky">
          {'relatedActivity' in entry &&
          typeof entry.relatedActivity === 'object' &&
          entry.relatedActivity?._status === 'published' ? (
            <div style={{ marginBottom: 22 }}>
              <p className="card-kicker">Focus Area</p>
              <h3 style={{ marginBlock: '6px 10px' }}>{entry.relatedActivity.title}</h3>
              <Link className="text-link" href={'/activities/' + entry.relatedActivity.slug}>
                Explore focus area <ArrowRight size={14} />
              </Link>
            </div>
          ) : null}

          {peerActivities.length > 0 ? (
            <>
              <p className="eyebrow" style={{ marginBottom: 6 }}>
                <span />
                Mission Focus Areas
              </p>
              <h2>Other Initiatives</h2>
              <ul className="agenda" style={{ marginBottom: 20 }}>
                {peerActivities.map(item => (
                  <li key={item.id}>
                    <Link className="text-link" href={'/activities/' + item.slug}>
                      {item.title} <ArrowRight size={14} />
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <p className="eyebrow" style={{ marginBottom: 6 }}>
                <span />
                Vivek Jyoti Mission
              </p>
              <h2>Participate</h2>
              <p>Support our educational, cultural and social initiatives across Bengal and Bharat.</p>
            </>
          )}

          <div style={{ display: 'grid', gap: 10 }}>
            <Link className="button button-primary" href="/donate">
              Support This Mission <ArrowUpRight size={15} />
            </Link>
            <Link className="button button-outline" href="/volunteer">
              Volunteer With Us <ArrowRight size={15} />
            </Link>
          </div>
        </aside>
      </div>
    </>
  )
}
