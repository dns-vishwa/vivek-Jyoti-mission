import { Award, CheckCircle2, Mail, Sparkles } from 'lucide-react'
import { BodyText, PageBanner } from '@/components/PublicSections'
import { CommunityForm } from '@/components/CommunityForm'
import { getPage, getSettings } from '@/lib/content'
import { getEnquiryCategories, getRoadmap, getSponsorshipCategories } from '@/lib/editorial'
import { conclaveContent } from '@/lib/mission-content'

export const metadata = { title: 'Sponsorship & Partnerships', alternates: { canonical: '/partnerships' } }

export default async function PartnershipsPage() {
  const [page, sponsorship, roadmap, enquiryCategories, { organisation }] = await Promise.all([
    getPage('partnerships'),
    getSponsorshipCategories(),
    getRoadmap(),
    getEnquiryCategories(),
    getSettings(),
  ])
  const contact = organisation.partnershipEmail || 'vivekjyoticommunications@gmail.com'
  const districtNames = roadmap.length
    ? roadmap.map(item => item.district)
    : [
        'Kolkata (Simla Para)',
        'North 24 Parganas',
        'South 24 Parganas',
        'Howrah',
        'Hooghly',
        'Bardhaman',
        'Bankura',
        'East Medinipur',
        'Dakshin Dinajpur',
        'Uttar Dinajpur',
        'Cooch Behar',
        'Nadia',
        'Malda',
        'Murshidabad',
      ]

  return (
    <>
      <PageBanner
        variant="maroon"
        title={page?.title || 'Sponsorship & Partnerships'}
        eyebrow="Media Conclave Series · Spirituality • Nationalism • Service"
        description={
          page?.summary ||
          'Your brand will not merely sponsor an event—your organisation becomes a partner in a year-long movement of ideas across Bengal.'
        }
        trail={[{ label: 'Support Us', href: '/support' }]}
      />

      <div className="section wrap content-grid">
        <div>
          <p className="eyebrow">
            <span />
            Why Brands Should Join
          </p>
          <h2 style={{ marginBottom: 14 }}>Thought Leadership &amp; Year-Long Engagement</h2>
          {page?.body ? (
            <>
              <BodyText data={page.body} />
              <BodyText data={page.bengaliBody} bengali />
            </>
          ) : (
            <div className="prose-content">
              <p>
                A pioneering year-long Media Conclave Series connecting spirituality, nationalism, culture, heritage and
                contemporary India—bringing together monks, scholars, professors, journalists, policymakers, entrepreneurs
                and young minds.
              </p>
              <p>
                Through district-level deliberations, live broadcasts, interviews, documentaries and digital news coverage,
                partners connect with value-driven citizens across generations.
              </p>
            </div>
          )}

          {/* Primary 4 Sponsorship Tiers */}
          <section className="event-details">
            <p className="eyebrow" style={{ marginBottom: 4 }}>
              <span />
              <Award size={14} /> Principal Sponsorship Categories
            </p>
            <h2>Four Series &amp; District Tiers</h2>
            {sponsorship.length ? (
              <div className="tier-grid" style={{ marginTop: 18 }}>
                {sponsorship.map((option, idx) => (
                  <article className={'tier-card' + (idx === 0 ? ' tier-card-featured' : '')} key={option.id}>
                    {option.description && <span className="tier-positioning">{option.description}</span>}
                    <h3>{option.name}</h3>
                    {option.benefits?.length ? (
                      <ul className="tier-benefits">
                        {option.benefits.map(benefit => (
                          <li key={benefit.id}>{benefit.benefit}</li>
                        ))}
                      </ul>
                    ) : null}
                  </article>
                ))}
              </div>
            ) : (
              <>
                <div className="tier-grid" style={{ marginTop: 18 }}>
                  {conclaveContent.sponsorshipTiers.map((tier, idx) => (
                    <article className={'tier-card' + (idx === 0 ? ' tier-card-featured' : '')} key={tier.name}>
                      <span className="tier-positioning">{tier.positioning}</span>
                      <h3>{tier.name}</h3>
                      <p className="tier-example">{tier.example}</p>
                      <ul className="tier-benefits">
                        {tier.benefits.map(benefit => (
                          <li key={benefit}>{benefit}</li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
                <p className="notice" style={{ marginTop: 16, fontSize: 13.5 }}>
                  Individual sponsorship deliverables, custom packages and district edition availability are finalised
                  directly with the organisers upon enquiry.
                </p>
              </>
            )}
          </section>

          {/* 8 Specialised Partnerships */}
          <section className="event-details">
            <p className="eyebrow" style={{ marginBottom: 4 }}>
              <span />
              <Sparkles size={14} /> Partner With Purpose
            </p>
            <h2>Specialised Sector Associations</h2>
            <div className="grid-2" style={{ marginTop: 16 }}>
              {conclaveContent.specialisedPartners.map(partner => (
                <article className="partner-card" key={partner.name} style={{ padding: 18 }}>
                  <h4>{partner.name}</h4>
                  <p className="card-summary">{partner.description}</p>
                </article>
              ))}
            </div>
          </section>

          {/* What Partners Receive & Direct Contact */}
          <section className="event-details side-panel" style={{ marginTop: 32 }}>
            <h3>What Our Partners Receive</h3>
            <ul className="agenda" style={{ marginBottom: 18 }}>
              {conclaveContent.partnerDeliverables.map(item => (
                <li key={item} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <CheckCircle2 size={16} color="var(--rust)" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="card-kicker" style={{ marginBottom: 4 }}>Official Partnership Desk</p>
            <a className="text-link" href={'mailto:' + contact}>
              <Mail size={15} /> {contact}
            </a>
          </section>
        </div>

        <div className="sticky">
          <CommunityForm kind="partnership">
            <p className="eyebrow" style={{ marginBottom: 2 }}>
              <span />
              Partnership Enquiry
            </p>
            <h2>Connect With the Conclave Secretariat</h2>
            <p>Submit your organisation’s interest and our partnership team will respond with tailored decks and availability.</p>
            <label>
              Organisation name
              <input name="organisation" required minLength={2} maxLength={120} autoComplete="organization" />
            </label>
            <label>
              Contact person
              <input name="contact" required minLength={2} maxLength={120} autoComplete="name" />
            </label>
            <div className="form-row">
              <label>
                Work email
                <input name="email" type="email" maxLength={254} required autoComplete="email" />
              </label>
              <label>
                Phone number
                <input name="phone" type="tel" required minLength={7} maxLength={20} autoComplete="tel" />
              </label>
            </div>
            <label>
              Preferred partnership category
              <select name="category">
                <option value="">Discuss options with the organisers</option>
                {enquiryCategories.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Preferred district (optional, for District Partners)
              <input name="district" maxLength={120} list="district-options" placeholder="e.g. Nadia, Howrah, Bankura" />
            </label>
            <datalist id="district-options">
              {districtNames.map(district => (
                <option key={district} value={district} />
              ))}
            </datalist>
            <label>
              Message &amp; objectives
              <textarea name="message" minLength={10} maxLength={3000} required />
            </label>
          </CommunityForm>
        </div>
      </div>
    </>
  )
}
