import Link from 'next/link'
import { ArrowUpRight, Youtube } from 'lucide-react'
import { getEditorial } from '@/lib/editorial'
import { EventMedia } from '@/components/EventMedia'
import { BodyText, PageBanner } from '@/components/PublicSections'
import { getEvents, getPage } from '@/lib/content'

export const metadata = { title: 'Media Gallery', alternates: { canonical: '/gallery' } }

export default async function GalleryPage() {
  const [allEvents, page, activities] = await Promise.all([
    getEvents(),
    getPage('gallery'),
    getEditorial('activities'),
  ])
  const activityMedia = activities.filter(activity => activity.gallery?.length || activity.videos?.length)
  const events = allEvents.filter(event => event.gallery?.length || event.videos?.length).reverse()

  return (
    <>
      <PageBanner
        title={page?.title || 'Media Gallery'}
        eyebrow="Photographs & Video Archives"
        description={page?.summary || 'Curated event documentation, cultural heritage photography and recorded video sessions across Vivek Jyoti Mission programmes.'}
      >
        <div className="button-row" style={{ marginTop: 20 }}>
          <a
            className="button button-primary"
            href="https://www.youtube.com/@swadesitvbharat?sub_confirmation=1"
            target="_blank"
            rel="noreferrer"
          >
            <Youtube size={16} /> Subscribe to SwadesiTV
          </a>
          <Link className="button button-outline" href="/media">
            Digital Media Platforms <ArrowUpRight size={15} />
          </Link>
        </div>
      </PageBanner>

      <div className="wrap section">
        <BodyText data={page?.body} />
        <BodyText data={page?.bengaliBody} bengali />

        {events.length || activityMedia.length ? (
          <>
            {events.map(event => (
              <article className="gallery-group" key={event.id}>
                <div className="gallery-group-header">
                  <div>
                    {event.demonstration && (
                      <p className="card-kicker" style={{ marginBottom: 4 }}>
                        Illustrative Cultural Archive · Independently Credited Photography
                      </p>
                    )}
                    <h2>{event.title}</h2>
                  </div>
                  <Link href={'/events/' + event.slug} className="button button-outline">
                    View programme page <ArrowUpRight size={14} />
                  </Link>
                </div>
                <EventMedia event={event} grouped />
              </article>
            ))}

            {activityMedia.map(activity => (
              <article className="gallery-group" key={'activity-' + activity.id}>
                <div className="gallery-group-header">
                  <div>
                    <p className="card-kicker" style={{ marginBottom: 4 }}>Mission Focus Area</p>
                    <h2>{activity.title}</h2>
                  </div>
                  <Link className="button button-outline" href={'/activities/' + activity.slug}>
                    Explore activity <ArrowUpRight size={14} />
                  </Link>
                </div>
                <EventMedia event={activity} groupKey={'activity-' + activity.id} />
              </article>
            ))}
          </>
        ) : (
          <div className="empty-panel">
            <h3>Photographs &amp; Recordings</h3>
            <p style={{ color: 'var(--muted)', marginTop: 6 }}>
              Event photographs and YouTube recordings uploaded to published events and activities automatically aggregate
              here.
            </p>
          </div>
        )}
      </div>
    </>
  )
}
