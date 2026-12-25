import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { imageURL } from '@/lib/content'
import type { Activity, Article, Initiative } from '@/payload-types'
import { eventDate } from '@/lib/domain'
import { focusAreas } from '@/lib/mission-content'
import { FocusIcon } from './Emblem'

const pillarLookup = new Map(focusAreas.map(area => [area.slug, area.pillar]))

export function EditorialCards({
  entries,
  base,
  numbered = false,
}: {
  entries: (Activity | Article | Initiative)[]
  base: string
  numbered?: boolean
}) {
  if (base === '/activities') {
    return (
      <div className="focus-ledger" role="list">
        {entries.map((entry, idx) => {
          const image = typeof entry.featuredImage === 'object' ? entry.featuredImage : null
          const href = base + '/' + entry.slug
          const pillar = pillarLookup.get(entry.slug ?? '') || 'Core Mission Pillar'
          const num = String(idx + 1).padStart(2, '0')

          return (
            <article key={entry.id} className="focus-row" role="listitem">
              {/* Column 1: Index + Medallion Icon */}
              <div className="focus-row-index">
                <span className="focus-row-num" aria-hidden="true">{num}</span>
                <span className="focus-medallion">
                  <FocusIcon slug={entry.slug} />
                </span>
              </div>

              {/* Column 2: Domain Kicker, Title & Bengali Subtitle */}
              <div className="focus-row-heading">
                <p className="focus-row-pillar">{pillar}</p>
                <h3>
                  <Link href={href}>{entry.title}</Link>
                </h3>
                {entry.bengaliTitle && (
                  <p className="focus-row-bengali" lang="bn">
                    {entry.bengaliTitle}
                  </p>
                )}
              </div>

              {/* Column 3: Editorial Summary */}
              <div className="focus-row-summary">
                {entry.summary && <p>{entry.summary}</p>}
              </div>

              {/* Column 4: Aligned Action CTA */}
              <div className="focus-row-cta">
                <Link className="focus-cta-button" href={href} aria-label={'Explore ' + entry.title}>
                  <span>Explore Initiative</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </article>
          )
        })}
      </div>
    )
  }

  return (
    <div className="event-grid">
      {entries.map((entry, idx) => {
        const image = typeof entry.featuredImage === 'object' ? entry.featuredImage : null
        const href = base + '/' + entry.slug
        const category = 'category' in entry && entry.category ? entry.category.replaceAll('-', ' ') : null

        return (
          <article key={entry.id} className="event-card">
            {image?.url && (
              <Link className="card-photo" href={href} tabIndex={-1} aria-hidden="true">
                <img src={imageURL(image, 640)} alt="" loading="lazy" width={640} height={380} />
                {category && <span className="card-category">{category}</span>}
              </Link>
            )}
            <div className="card-body">
              {numbered && <span className="focus-index">0{idx + 1}</span>}
              {!image?.url && category && <p className="card-kicker">{category}</p>}
              {'publicationDate' in entry && entry.publicationDate && (
                <p className="event-meta">
                  {eventDate(entry.publicationDate)}
                  {entry.author ? ` · ${entry.author}` : ''}
                </p>
              )}
              <h3>
                <Link href={href}>{entry.title}</Link>
              </h3>
              {entry.bengaliTitle && (
                <p className="card-bengali" lang="bn">
                  {entry.bengaliTitle}
                </p>
              )}
              {entry.summary && <p className="card-summary">{entry.summary}</p>}
              <Link className="card-link" href={href} aria-label={'Explore ' + entry.title}>
                Read dispatch <ArrowUpRight size={14} />
              </Link>
            </div>
          </article>
        )
      })}
    </div>
  )
}
