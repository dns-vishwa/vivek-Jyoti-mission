import Link from 'next/link'
import { ArrowRight, CalendarDays, MapPin } from 'lucide-react'
import { eventDate, eventState } from '@/lib/domain'
import { imageURL, type PublicEvent } from '@/lib/content'
import { Emblem } from './Emblem'

export function EventCards({ events }: { events: PublicEvent[] }) {
  if (!events.length) {
    return (
      <div className="empty-panel">
        <p>No confirmed public programmes are currently listed under this selection.</p>
      </div>
    )
  }

  if (events.length === 1) {
    const event = events[0]
    const image = event.thumbnail ?? event.banner
    const href = '/events/' + event.slug
    const state = eventState(event)
    return (
      <article className="event-spotlight">
        <div className="event-spotlight-visual">
          {image?.url ? (
            <img src={imageURL(image, 960)} alt={image.alt || event.title} width={960} height={600} />
          ) : (
            <div className="event-spotlight-seal">
              <Emblem />
              <span className="spotlight-seal-label">Vivek Jyoti Mission</span>
              <strong className="spotlight-seal-title">{event.categoryName || 'National Thought Conclave'}</strong>
              <span className="spotlight-seal-motto">Spirituality • Nationalism • Service</span>
            </div>
          )}
        </div>
        <div className="event-spotlight-body">
          <div className="event-card-top">
            <span className="card-kicker">{event.categoryName || 'Featured Programme'}</span>
            <span className={'state-tag state-' + state}>{state}</span>
          </div>
          <h3>
            <Link href={href}>{event.title}</Link>
          </h3>
          {event.bengaliTitle && (
            <p className="card-bengali" lang="bn">
              {event.bengaliTitle}
            </p>
          )}
          {event.summary && <p className="spotlight-summary">{event.summary}</p>}
          <div className="spotlight-meta-bar">
            {event.startAt && (
              <span className="event-meta">
                <CalendarDays size={15} /> {eventDate(event.startAt)}
              </span>
            )}
            {event.location && (
              <span className="event-meta">
                <MapPin size={15} /> {event.venue ? `${event.venue}, ${event.location}` : event.location}
              </span>
            )}
          </div>
          <div className="button-row" style={{ marginTop: 'auto', paddingTop: 12 }}>
            <Link className="button button-primary" href={href}>
              {state === 'completed' ? 'Explore Event Archive' : 'Programme Details & Registration'} <ArrowRight size={15} />
            </Link>
            <Link className="button button-outline" href="/partnerships">
              Sponsorship Enquiry
            </Link>
          </div>
        </div>
      </article>
    )
  }

  return (
    <div className="event-grid">
      {events.map(event => {
        const image = event.thumbnail ?? event.banner
        const href = '/events/' + event.slug
        const state = eventState(event)
        const photoCount = event.gallery?.length ?? 0
        return (
          <article key={event.id} className="event-card">
            <Link href={href} tabIndex={-1} aria-hidden="true" className="card-photo">
              {image?.url ? (
                <img src={imageURL(image, 760)} alt="" loading="lazy" width={760} height={480} />
              ) : (
                <div className="card-emblem-fallback">
                  <Emblem />
                </div>
              )}
              {event.demonstration && <span className="card-badge-demo">Illustrative Preview</span>}
              {photoCount > 0 && <span className="card-badge-photos">{photoCount} Photos</span>}
            </Link>
            <div className="card-body">
              <div className="event-card-top">
                <span className="card-kicker">{event.categoryName || 'Programme'}</span>
                <span className={'state-tag state-' + state}>{state}</span>
              </div>

              <h3 className="event-card-title">
                <Link href={href}>{event.title}</Link>
              </h3>

              {event.bengaliTitle && (
                <p className="card-bengali" lang="bn">
                  {event.bengaliTitle}
                </p>
              )}

              {event.summary && <p className="card-summary event-card-summary">{event.summary}</p>}

              <div className="event-card-footer">
                {(event.startAt || event.location) && (
                  <div className="event-card-meta-list">
                    {event.startAt && (
                      <p className="event-meta">
                        <CalendarDays size={14} />
                        <span>{eventDate(event.startAt)}</span>
                      </p>
                    )}
                    {event.location && (
                      <p className="event-meta event-location">
                        <MapPin size={14} />
                        <span>{event.venue ? `${event.venue}, ${event.location}` : event.location}</span>
                      </p>
                    )}
                  </div>
                )}
                <Link className="card-link" href={href}>
                  {state === 'completed' ? 'Explore event archive' : 'Programme details & registration'} <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}
