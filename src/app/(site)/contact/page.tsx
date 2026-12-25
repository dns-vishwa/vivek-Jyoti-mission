import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react'
import { ContactForm } from '@/components/ContactForm'
import { BodyText, PageBanner } from '@/components/PublicSections'
import { getPage, getSettings, safeHref } from '@/lib/content'

export const metadata = { title: 'Contact Us', alternates: { canonical: '/contact' } }

const enquirySubjects: Record<string, string> = {
  donation: 'Donation enquiry',
  volunteering: 'Volunteering enquiry',
  partnership: 'Partnership enquiry',
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string | string[] }> }) {
  const [{ organisation }, page] = await Promise.all([getSettings(), getPage('contact')])
  const { topic } = await searchParams
  const subject = typeof topic === 'string' && Object.hasOwn(enquirySubjects, topic) ? enquirySubjects[topic] : undefined

  return (
    <>
      <PageBanner
        title={page?.title || 'Contact Us'}
        eyebrow="Institutional Correspondence"
        description={
          page?.summary ||
          'For donations, volunteering, Media Conclave partnerships, event participation and general Trust enquiries.'
        }
      />

      <div className="section wrap content-grid">
        <section className="form-panel">
          <p className="eyebrow" style={{ marginBottom: 4 }}>
            <span />
            Direct Message
          </p>
          <h2>Send an Enquiry</h2>
          <p>Complete the form below and the appropriate desk at Vivek Jyoti Mission will review your message.</p>
          <BodyText data={page?.body} />
          <BodyText data={page?.bengaliBody} bengali />
          <ContactForm subject={subject} />
        </section>

        <aside className="side-panel sticky">
          <p className="eyebrow" style={{ marginBottom: 4 }}>
            <span />
            Organisation Identity
          </p>
          <h2>{organisation.shortName}</h2>
          <p style={{ fontWeight: 600, color: 'var(--wine)' }}>{organisation.name}</p>
          <p className="card-kicker">{organisation.tagline}</p>
          <p lang="bn" style={{ color: 'var(--rust)', fontSize: 16, marginBottom: 16 }}>
            {organisation.bengaliName}
          </p>

          {(organisation.address || organisation.email || organisation.phone) && (
            <ul className="agenda" style={{ marginBottom: 18 }}>
              {organisation.address && (
                <li style={{ display: 'flex', gap: 8 }}>
                  <MapPin size={16} color="var(--rust)" style={{ flexShrink: 0, marginTop: 3 }} />
                  <span>{organisation.address}</span>
                </li>
              )}
              {organisation.email && (
                <li>
                  <a className="text-link" href={'mailto:' + organisation.email}>
                    <Mail size={15} /> {organisation.email}
                  </a>
                </li>
              )}
              {organisation.phone && (
                <li>
                  <a className="text-link" href={'tel:' + organisation.phone.replace(/[^\d+]/g, '')}>
                    <Phone size={15} /> {organisation.phone}
                  </a>
                </li>
              )}
            </ul>
          )}

          {organisation.partnershipEmail && (
            <div className="notice" style={{ marginBottom: 18 }}>
              <small className="card-kicker" style={{ display: 'block', marginBottom: 4 }}>
                Media Conclave &amp; Sponsorship Desk
              </small>
              <a className="text-link" href={'mailto:' + organisation.partnershipEmail}>
                <Mail size={14} /> {organisation.partnershipEmail}
              </a>
            </div>
          )}

          <div style={{ display: 'grid', gap: 9 }}>
            <Link className="button button-outline" href="/partnerships">
              Partnership Enquiry Form <ArrowRight size={15} />
            </Link>
            <Link className="button button-outline" href="/volunteer">
              Volunteer Application <ArrowRight size={15} />
            </Link>
            {organisation.socialLinks.map((link: { label: string; href: string }) => (
              <Link key={link.href} className="text-link" href={safeHref(link.href)}>
                {link.label} <ArrowUpRight size={13} />
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </>
  )
}
