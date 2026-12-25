import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { EventCards } from '@/components/EventCards'
import { BodyText, PageBanner } from '@/components/PublicSections'
import { getEvents, getPage } from '@/lib/content'
import { eventState } from '@/lib/domain'
import { eventCategories } from '@/lib/mission-content'

export const metadata = { title: 'Events & Conclaves', alternates: { canonical: '/events' } }

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ category?: string | string[] }> }) {
  const [allEvents, page, query] = await Promise.all([getEvents(), getPage('events'), searchParams])
  const categories = Array.from(
    new Set([...eventCategories, ...allEvents.flatMap(event => (event.categoryName ? [event.categoryName] : []))]),
  )
  const category = typeof query.category === 'string' && categories.includes(query.category) ? query.category : ''
  const events = category ? allEvents.filter(event => event.categoryName === category) : allEvents
  const current = events.filter(event => !event.archived && ['upcoming', 'ongoing'].includes(eventState(event)))
  const archive = events.filter(event => event.archived || ['completed', 'cancelled'].includes(eventState(event))).reverse()

  return (
    <>
      <PageBanner
        title={page?.title || 'Events & Conclaves'}
        eyebrow="Programmes, Thought Conclaves & Archives"
        description={page?.summary || 'Explore upcoming gatherings, register online, and inspect recorded archives from completed symposia.'}
      >
        <div className="button-row" style={{ marginTop: 20 }}>
          <Link className="button button-primary" href="/media-conclave">
            Media Conclave Series <ArrowUpRight size={15} />
          </Link>
          <a className="button button-outline" href="#past-events">
            Past Events Archive <ArrowRight size={15} />
          </a>
        </div>
      </PageBanner>

      <section className="section wrap" id="upcoming-events">
        <BodyText data={page?.body} />
        <BodyText data={page?.bengaliBody} bengali />

        <div className="section-heading">
          <div className="section-heading-copy">
            <p className="eyebrow">
              <span />
              Open &amp; Scheduled Programmes
            </p>
            <h2>Upcoming Events</h2>
            <p>Filter programmes by category or open an event page for agenda details and ticket booking.</p>
          </div>
        </div>

        <form className="event-category-filter" action="/events">
          <label>
            Programme category
            <select name="category" defaultValue={category}>
              <option value="">All categories</option>
              {categories.map(name => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <button className="button button-outline" type="submit">
            Apply filter
          </button>
          {category && (
            <Link className="text-link" href="/events">
              Clear filter
            </Link>
          )}
        </form>

        <EventCards events={current} />
      </section>

      <section className="section section-tinted" id="past-events">
        <div className="wrap">
          <div className="section-heading">
            <div className="section-heading-copy">
              <p className="eyebrow">
                <span />
                Completed Symposia &amp; Gatherings
              </p>
              <h2>Past Events Archive</h2>
              <p>Permanent programme records, speaker contributions, photo galleries and video recordings.</p>
            </div>
            <Link className="button button-outline" href="/media-conclave#previous">
              Early Media Conclaves <ArrowUpRight size={15} />
            </Link>
          </div>
          <EventCards events={archive} />
        </div>
      </section>
    </>
  )
}
