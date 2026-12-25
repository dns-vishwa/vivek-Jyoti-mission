import type { Metadata } from 'next'
import Link from 'next/link'
import { EditorialCards } from '@/components/EditorialCards'
import { getEditorial, getPartners } from '@/lib/editorial'
import { notFound } from 'next/navigation'
import { ArrowRight, ArrowUpRight, CheckCircle2, Compass, HandHeart, Youtube } from 'lucide-react'
import { BodyText, PageBanner } from '@/components/PublicSections'
import { OrnamentalRule } from '@/components/Emblem'
import { getAnnouncements, getPage, getSettings, imageURL, missionSignedPortrait, safeHref, stock } from '@/lib/content'
import { eventDate } from '@/lib/domain'
import {
  coverageTopics,
  eventCategories,
  missionBody,
  missionMotto,
  missionPages,
  objectives,
  reasonsToStand,
  vision,
} from '@/lib/mission-content'

const policies: Record<string, string> = {
  'privacy-policy': 'Privacy Policy',
  terms: 'Terms & Conditions',
  'cancellation-refund': 'Cancellation & Refund Policy',
}
const news = { title: 'News & Updates', summary: 'Official dispatches, press coverage and announcements from Vivek Jyoti Mission.', blocks: [] }
const fallbackPage = (slug: string) =>
  slug === 'news' ? news : Object.hasOwn(missionPages, slug) ? missionPages[slug] : undefined
const policyTitle = (slug: string) => (Object.hasOwn(policies, slug) ? policies[slug] : undefined)
type Props = { params: Promise<{ page: string }>; searchParams: Promise<{ preview?: string }> }

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { page } = await params
  const preview = (await searchParams).preview === '1'
  const entry = await getPage(page, preview)
  if (preview && !entry) notFound()
  const fallback = fallbackPage(page)
  const title = entry?.seo?.title || entry?.title || fallback?.title || policyTitle(page)
  const description = entry?.seo?.description || entry?.summary || fallback?.summary || undefined
  const socialImage = entry?.seo?.image
  const images = typeof socialImage === 'object' && socialImage?.url ? [socialImage.url] : undefined
  return {
    title,
    description,
    alternates: { canonical: '/' + page },
    openGraph: { title, description, images },
    twitter: { card: 'summary_large_image', title, description, images },
    robots: preview || (policyTitle(page) && !entry) ? { index: false, follow: true } : undefined,
  }
}

const pageEyebrows: Record<string, string> = {
  about: 'Vivek Jyoti Mission Public Charitable Trust',
  'vision-mission': 'Guiding Philosophy & Objectives',
  activities: 'Education • Empowerment • Service',
  media: 'Building Narratives for a Conscious Bharat',
  news: 'Institutional Dispatches & Media Coverage',
  support: 'Stand With Vivek Jyoti Mission',
}

export default async function ContentPage({ params, searchParams }: Props) {
  const { page } = await params
  const preview = (await searchParams).preview === '1'
  const entry = await getPage(page, preview)
  if (preview && !entry) notFound()
  const fallback = fallbackPage(page)
  const title = entry?.title || fallback?.title || policyTitle(page)
  if (!title) notFound()
  const body = entry?.body ?? (fallback?.blocks.length ? missionBody(fallback.blocks) : null)

  return (
    <>
      <PageBanner
        variant={page === 'about' || page === 'support' ? 'maroon' : 'light'}
        title={title}
        eyebrow={preview ? 'Private CMS preview' : pageEyebrows[page] || 'Institutional Document'}
        description={entry?.summary || fallback?.summary}
      />

      <div className="wrap section">
        {typeof entry?.banner === 'object' && entry.banner?.url && (
          <img
            className="event-banner-image"
            src={imageURL(entry.banner, 1400)}
            alt={entry.banner.alt}
            width={1400}
            height={620}
          />
        )}

        {page === 'about' ? (
          <AboutFullLayout body={body} bengaliBody={entry?.bengaliBody} />
        ) : page === 'activities' ? (
          <ActivitiesFullLayout entryBody={entry?.body} bengaliBody={entry?.bengaliBody} />
        ) : page === 'news' ? (
          <NewsList />
        ) : page === 'support' ? (
          <SupportFullLayout body={body} bengaliBody={entry?.bengaliBody} />
        ) : page === 'media' ? (
          <MediaFullLayout body={body} bengaliBody={entry?.bengaliBody} />
        ) : (
          <>
            <BodyText data={body} />
            <BodyText data={entry?.bengaliBody} bengali />
            {!entry && policyTitle(page) && (
              <p className="notice">
                Publication pending. The Trust’s officially approved {title.toLowerCase()} will be published here prior to
                live transactions.
              </p>
            )}
          </>
        )}
      </div>
    </>
  )
}

async function AboutFullLayout({
  body,
  bengaliBody,
}: {
  body: Parameters<typeof BodyText>[0]['data']
  bengaliBody?: Parameters<typeof BodyText>[0]['data']
}) {
  const { home, aboutImage } = await getSettings()
  const photo = aboutImage ?? stock.ceremony

  return (
    <>
      <div className="content-grid">
        <div>
          <p className="eyebrow">
            <span />
            Institutional Identity
          </p>
          <h2 style={{ marginBottom: 16 }}>Inspired by the Ideals of Swami Vivekananda</h2>
          <BodyText data={body} />
          <BodyText data={bengaliBody} bengali />

          <div className="quote-monument">
            <blockquote>“Arise, awake and stop not till the goal is reached.”</blockquote>
            <cite>— Swami Vivekananda · Guiding Inspiration of Vivek Jyoti Mission</cite>
          </div>
        </div>

        <aside className="side-panel">
          <figure style={{ margin: 0 }}>
            <img
              src={missionSignedPortrait.url}
              alt={missionSignedPortrait.alt}
              width={missionSignedPortrait.width}
              height={missionSignedPortrait.height}
              style={{ width: '100%', aspectRatio: '1/1.18', objectPosition: 'center 25%', border: '1px solid var(--line-strong)', filter: 'sepia(0.18)' }}
            />
            <figcaption className="event-meta" style={{ marginTop: 10 }}>
              <span>Swami Vivekananda (1863 – 1902)</span>
            </figcaption>
          </figure>
          <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--line)' }}>
            <p className="card-kicker" style={{ marginBottom: 8 }}>Guiding Principles</p>
            <div className="pillar-trio" style={{ marginTop: 0 }}>
              <span className="pillar-chip">Education</span>
              <span className="pillar-chip">Empowerment</span>
              <span className="pillar-chip">Service</span>
            </div>
          </div>
        </aside>
      </div>

      <div style={{ marginBlock: 48 }}>
        <OrnamentalRule label={missionMotto} />
      </div>

      <section className="about-section" style={{ marginBottom: 48 }}>
        <figure className="about-photo">
          <img src={imageURL(photo, 950)} alt={photo.alt} width={950} height={650} loading="lazy" />
          <figcaption>
            <span>Education • Empowerment • Service</span>
          </figcaption>
        </figure>
        <div>
          <p className="eyebrow">
            <span />
            Philosophy &amp; Purpose
          </p>
          <h2>Vision &amp; Charitable Objectives</h2>
          <div className="principles" style={{ gridTemplateColumns: '1fr', margin: '18px 0' }}>
            <div>
              <Compass />
              <h3>{home.visionTitle}</h3>
              <p>{vision}</p>
            </div>
            <div>
              <HandHeart />
              <h3>{home.missionTitle}</h3>
              <ul style={{ margin: '10px 0 0', paddingLeft: 18, display: 'grid', gap: 6, color: 'var(--muted)', fontSize: 14.5 }}>
                {objectives.map(obj => (
                  <li key={obj}>{obj}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="button-row">
            <Link className="button button-primary" href="/activities">
              Explore Our Activities <ArrowRight size={16} />
            </Link>
            <Link className="button button-outline" href="/media-conclave">
              Media Conclave Series <ArrowRight size={16} />
            </Link>
            <Link className="button button-outline" href="/donate">
              Support the Trust <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}

async function ActivitiesFullLayout({
  entryBody,
  bengaliBody,
}: {
  entryBody?: Parameters<typeof BodyText>[0]['data']
  bengaliBody?: Parameters<typeof BodyText>[0]['data']
}) {
  const activities = await getEditorial('activities')
  return (
    <>
      {entryBody && (
        <div style={{ marginBottom: 32 }}>
          <BodyText data={entryBody} />
          <BodyText data={bengaliBody} bengali />
        </div>
      )}

      {activities.length > 0 && (
        <section>
          <div className="section-heading">
            <div className="section-heading-copy">
              <p className="eyebrow">
                <span />
                Five Official Focus Areas
              </p>
              <h2>Core Pillars of Mission Activity</h2>
              <p>
                Each focus area connects grass-roots education, intellectual deliberation, ethical citizenship and
                sustainable agriculture.
              </p>
            </div>
          </div>
          <EditorialCards entries={activities} base="/activities" />
        </section>
      )}

      <section className="event-details" style={{ marginTop: 56, paddingTop: 36, borderTop: '1px solid var(--line)' }}>
        <p className="eyebrow">
          <span />
          Programme Directory
        </p>
        <h2>Browse Events &amp; Conclaves by Category</h2>
        <p style={{ color: 'var(--muted)', maxWidth: '64ch' }}>
          Select an official programme category to inspect upcoming registrations, archives, photo galleries and recorded
          proceedings.
        </p>
        <div className="mission-kind-list">
          {eventCategories.map(category => (
            <Link key={category} href={'/events?category=' + encodeURIComponent(category)}>
              {category} <ArrowRight size={14} />
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}

async function MediaFullLayout({
  body,
  bengaliBody,
}: {
  body: Parameters<typeof BodyText>[0]['data']
  bengaliBody?: Parameters<typeof BodyText>[0]['data']
}) {
  const partners = await getPartners()
  return (
    <>
      <div className="content-grid" style={{ marginBottom: 44 }}>
        <div>
          <BodyText data={body} />
          <BodyText data={bengaliBody} bengali />
        </div>
        <aside className="side-panel">
          <p className="eyebrow" style={{ marginBottom: 6 }}>
            <span />
            Editorial Coverage
          </p>
          <h2>Seven Focus Domains</h2>
          <div className="chip-cloud" style={{ marginTop: 14 }}>
            {coverageTopics.map(topic => (
              <span className="chip" key={topic}>{topic}</span>
            ))}
          </div>
        </aside>
      </div>

      <div className="grid-2">
        {partners.map(partner => (
          <article className="partner-card" key={partner.id}>
            <span className="partner-role-badge">{partner.relationship.replaceAll('-', ' ')}</span>
            <h3>{partner.name}</h3>
            <p className="card-summary">{partner.description}</p>
            <div className="partner-actions">
              {partner.website && (
                <Link className="text-link" href={safeHref(partner.website, '/gallery')}>
                  Open platform <ArrowUpRight size={14} />
                </Link>
              )}
              {partner.socialLinks?.map(link => {
                const isYoutube = link.href.includes('youtube.com')
                return (
                  <Link
                    key={link.href}
                    className={isYoutube ? 'button button-primary' : 'text-link'}
                    style={isYoutube ? { minHeight: 36, padding: '7px 14px', fontSize: 12.5 } : undefined}
                    href={safeHref(link.href)}
                  >
                    {isYoutube && <Youtube size={15} />}
                    {link.label} <ArrowUpRight size={13} />
                  </Link>
                )
              })}
            </div>
          </article>
        ))}
      </div>
    </>
  )
}

async function NewsList() {
  const [announcements, articles] = await Promise.all([getAnnouncements(), getEditorial('articles')])
  if (!announcements.length && !articles.length) {
    return (
      <div className="empty-panel">
        <h3 style={{ marginBottom: 6 }}>Official Dispatches &amp; Press Coverage</h3>
        <p style={{ color: 'var(--muted)' }}>
          Verified mission updates, event announcements, press releases and media coverage articles published through
          Payload CMS appear here automatically.
        </p>
      </div>
    )
  }
  return (
    <>
      {articles.length > 0 && <EditorialCards entries={articles} base="/news" />}
      {announcements.length > 0 && (
        <div className="news-list" style={{ marginTop: articles.length ? 28 : 0 }}>
          {announcements.map(announcement => {
            const href = safeHref(announcement.link, '')
            return (
              <article key={announcement.id}>
                {announcement.startsAt && <p className="event-meta">{eventDate(announcement.startsAt)}</p>}
                <h2 className="news-title">{announcement.title}</h2>
                {href && (
                  <Link className="text-link" href={href} aria-label={'Read update: ' + announcement.title}>
                    Read update <ArrowUpRight size={15} />
                  </Link>
                )}
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}

function SupportFullLayout({
  body,
  bengaliBody,
}: {
  body: Parameters<typeof BodyText>[0]['data']
  bengaliBody?: Parameters<typeof BodyText>[0]['data']
}) {
  return (
    <>
      <div className="content-grid">
        <div>
          <BodyText data={body} />
          <BodyText data={bengaliBody} bengali />

          <div className="grid-2" style={{ marginTop: 28 }}>
            {reasonsToStand.map(item => (
              <article className="partner-card" key={item.title}>
                <CheckCircle2 size={20} color="var(--rust)" />
                <h3>{item.title}</h3>
                <p className="card-summary">{item.description}</p>
              </article>
            ))}
          </div>
        </div>

        <aside className="side-panel">
          <p className="eyebrow" style={{ marginBottom: 6 }}>
            <span />
            Participate
          </p>
          <h2>Ways to Stand With Us</h2>
          <p>
            Support educational and charitable programmes, sponsor a district or national thought conclave, or contribute
            your skills as a volunteer.
          </p>
          <div style={{ display: 'grid', gap: 10, marginTop: 18 }}>
            <Link className="button button-donate" href="/donate">
              Proceed to Donations <ArrowRight size={16} />
            </Link>
            <Link className="button button-outline" href="/partnerships">
              Sponsorship &amp; Partnerships <ArrowRight size={16} />
            </Link>
            <Link className="button button-outline" href="/volunteer">
              Volunteer Application <ArrowRight size={16} />
            </Link>
          </div>
        </aside>
      </div>
    </>
  )
}
