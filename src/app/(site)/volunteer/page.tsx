import { HandHeart } from 'lucide-react'
import { BodyText, PageBanner } from '@/components/PublicSections'
import { CommunityForm } from '@/components/CommunityForm'
import { getPage } from '@/lib/content'
import { volunteerInterests } from '@/cms/phase-two'

export const metadata = { title: 'Volunteer With Us', alternates: { canonical: '/volunteer' } }

const volunteerAreas = [
  { title: 'Education & Literacy Initiatives', detail: 'Assist with reading drives, youth mentoring and community study circles.' },
  { title: 'Event & Conclave Volunteering', detail: 'Support on-ground hospitality, delegate registration and session coordination.' },
  { title: 'Cultural & Spiritual Programmes', detail: 'Contribute to heritage awareness events, lectures and commemorative gatherings.' },
  { title: 'Community Service (Seva)', detail: 'Participate in grass-roots civic outreach and compassionate social welfare.' },
  { title: 'Media & Communications', detail: 'Support photography, documentation, Bengali/English editorial writing and digital outreach.' },
  { title: 'Agricultural Initiatives', detail: 'Engage with rural outreach connecting Rishi-Krishi wisdom and scientific organic farming.' },
]

export default async function VolunteerPage() {
  const page = await getPage('volunteer')
  return (
    <>
      <PageBanner
        title={page?.title || 'Volunteer With Vivek Jyoti Mission'}
        eyebrow="Seva • Civic Responsibility • Community Action"
        description={
          page?.summary ||
          'Join educators, students, professionals and community members working to build an enlightened and compassionate society.'
        }
        trail={[{ label: 'Support Us', href: '/support' }]}
      />

      <div className="wrap section content-grid">
        <div>
          <p className="eyebrow">
            <span />
            <HandHeart size={14} /> Service in Action
          </p>
          <h2 style={{ marginBottom: 14 }}>Where Volunteers Contribute</h2>
          <BodyText data={page?.body} />
          <BodyText data={page?.bengaliBody} bengali />

          <div className="grid-2" style={{ marginTop: 20 }}>
            {volunteerAreas.map(area => (
              <article className="partner-card" key={area.title} style={{ padding: 20 }}>
                <h3>{area.title}</h3>
                <p className="card-summary">{area.detail}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="sticky">
          <CommunityForm kind="volunteer">
            <p className="eyebrow" style={{ marginBottom: 2 }}>
              <span />
              Volunteer Application
            </p>
            <h2>Express Your Interest</h2>
            <p>Select one or more areas where you would like to contribute. Submissions are stored securely for organiser review.</p>
            <label>
              Full name
              <input name="name" required minLength={2} maxLength={120} autoComplete="name" />
            </label>
            <div className="form-row">
              <label>
                Email address
                <input name="email" type="email" required maxLength={254} autoComplete="email" />
              </label>
              <label>
                Phone number (optional)
                <input name="phone" type="tel" maxLength={20} autoComplete="tel" />
              </label>
            </div>
            <fieldset>
              <legend>Areas of interest</legend>
              {volunteerInterests.map(interest => (
                <label className="choice-label" key={interest}>
                  <input type="checkbox" name="interests" value={interest} />
                  <span>{interest}</span>
                </label>
              ))}
            </fieldset>
            <label>
              Background or how you would like to help (optional)
              <textarea name="message" maxLength={1800} />
            </label>
          </CommunityForm>
        </div>
      </div>
    </>
  )
}
