import path from 'node:path'
import { getPayload, type CollectionSlug, type RequiredDataFromCollectionSlug, type Where } from 'payload'
import config from '../src/payload.config'
import { conclaveContent, focusAreas, missionBody } from '../src/lib/mission-content'
import { defaultNav } from '../src/lib/content'
import { slugify } from '../src/lib/domain'
import brochure from './content/conclave-brochure.json'

const payload = await getPayload({ config })
async function ensure<T extends CollectionSlug>(collection: T, where: Where, data: RequiredDataFromCollectionSlug<T>) {
  const { docs } = await payload.find({ collection, where, limit: 1, depth: 0 })
  return docs[0] ?? await payload.create({ collection, data })
}
const matches = (name: string, value: string) => ({ [name]: { equals: value } })
try {
  const initiative = await ensure('initiatives', matches('slug', 'media-conclave'), {
    slug: 'media-conclave', title: 'Media Conclave Series', message: 'Igniting Conversations. Inspiring Action. Empowering India.',
    summary: 'A year-long series of dialogues, deliberations and actions on spirituality, nationalism and service.',
    body: missionBody(brochure.initiative as Parameters<typeof missionBody>[0]), _status: 'published',
  })
  const partners = [
    { name: 'Pranam TV Bharat', website: 'https://pranamtvbharat.com', relationship: 'presenter', description: 'A digital news portal committed to Sanatana Dharma, the thoughts of nationalists and stories of spiritual inspiration.' },
    { name: 'Democratic Indians', website: 'https://democraticindians.in', relationship: 'presenter', description: 'A platform that covers national policies, initiatives and the Government of India’s programmes.' },
    { name: 'AROHEENI – A Trust for Women', website: 'https://aroheeni.co', relationship: 'supporting-organisation',
      description: 'Inspired by Holy Mother Ma Sarada and Swami Vivekananda, Aroheeni works to build empowered, compassionate and courageous women.',
      socialLinks: [{ label: 'Aroheeni information site', href: 'https://aroheeni.info' }] },
    { name: 'SwadesiTV', website: 'https://www.youtube.com/@swadesitvbharat', relationship: 'digital-platform', description: 'A video channel featured in the Mission’s digital media materials.',
      socialLinks: [{ label: 'Subscribe to SwadesiTV', href: 'https://www.youtube.com/@swadesitvbharat?sub_confirmation=1' }] },
  ] as const
  const partnerIds: number[] = []
  for (const [index, partner] of partners.entries()) {
    const entry = await ensure('partners', matches('name', partner.name), {
      ...partner, socialLinks: 'socialLinks' in partner ? [...partner.socialLinks] : [], displayOrder: index + 1,
      relatedInitiative: initiative.id, _status: 'published',
    })
    partnerIds.push(entry.id)
  }
  const current = await payload.findByID({ collection: 'initiatives', id: initiative.id, depth: 0, draft: true })
  if (!current.organisations?.length && current._status === 'published' && current.createdAt === current.updatedAt) await payload.update({
    collection: 'initiatives', id: initiative.id, data: { organisations: partnerIds }, overrideAccess: true,
  })
  for (const [index, area] of focusAreas.entries()) {
    const slug = slugify(area.title)
    await ensure('activities', matches('slug', slug), { slug, title: area.title, summary: area.description,
      body: missionBody([{ paragraph: area.description }]), displayOrder: index + 1, _status: 'published' })
  }
  async function ensurePhoto(relUrl: string, alt: string) {
    const filename = path.basename(relUrl)
    const { docs: [existing] } = await payload.find({ collection: 'media', where: matches('filename', filename), limit: 1 })
    return existing ?? await payload.create({
      collection: 'media',
      data: { alt },
      filePath: path.resolve('public', relUrl.replace(/^\//, '')),
    })
  }

  for (const edition of conclaveContent.historicalEditions) {
    const contributions = []
    for (const item of edition.speakers) {
      const speaker = await ensure('speakers', matches('name', item.name), { name: item.name })
      contributions.push({ speaker: speaker.id, designation: item.designation || undefined, contribution: missionBody([{ paragraph: item.summary }]) })
    }
    const galleryDocs = []
    for (const photo of edition.gallery) {
      const mediaDoc = await ensurePhoto(photo.url, photo.alt)
      galleryDocs.push({ photo: mediaDoc.id, caption: photo.caption, alt: photo.alt, featured: Boolean(photo.featured) })
    }
    const heroMediaId = galleryDocs[0]?.photo
    const { docs: historical } = await payload.find({ collection: 'events', draft: true, where: matches('slug', edition.slug), limit: 1 })
    if (!historical.length) {
      const isVerifiedPhotoConclave = galleryDocs.length > 0
      await payload.create({
        collection: 'events',
        draft: !isVerifiedPhotoConclave,
        data: {
          title: edition.theme,
          bengaliTitle: edition.bengaliTitle,
          slug: edition.slug,
          initiative: initiative.id,
          startAt: edition.startAt,
          endAt: edition.endAt,
          venue: edition.venue,
          location: edition.location,
          capacity: 200,
          organiser: 'Vivek Jyoti Mission Public Charitable Trust',
          lifecycle: isVerifiedPhotoConclave ? 'completed' : 'auto',
          _status: isVerifiedPhotoConclave ? 'published' : 'draft',
          summary: edition.summary,
          description: missionBody([{ paragraph: edition.summary }]),
          banner: heroMediaId,
          thumbnail: heroMediaId,
          speakers: contributions.map(item => item.speaker),
          speakerContributions: contributions,
          gallery: galleryDocs,
        },
      })
    }
  }
  for (const [index, stop] of brochure.roadmap.entries()) await ensure('district-roadmap', matches('district', stop.district), {
    district: stop.district, proposedVenue: stop.venue, locationDescription: stop.description, status: 'proposed', publiclyVisible: false, displayOrder: index + 1,
  })
  for (const [index, [label, value, unit]] of [
    ['Social media followers', '11,274', 'followers'], ['Website visitors', '93,733', 'visitors'], ['YouTube subscribers', '9,937', 'subscribers'],
    ['Video views', '834,571', 'views'], ['Event attendees', '175–200', 'attendees'], ['Proposed district coverage', '13', 'districts'],
    ['Media impressions', '30', ''],
  ].entries()) await ensure('impact-statistics', matches('label', label), {
    label, value, unit, source: 'Media Conclave brochure · Section 16', verified: false, publiclyVisible: false, displayOrder: index + 1,
  })
  for (const [index, category] of brochure.sponsors.entries()) await ensure('sponsorship-categories', matches('name', category.name), {
    name: category.name, description: category.description, benefits: (category.benefits ?? []).map(benefit => ({ benefit })),
    publiclyVisible: false, enquiriesOpen: true, displayOrder: index + 1,
  })
  await ensure('pages', matches('slug', 'partnerships'), {
    title: 'Sponsorship & Partnerships', slug: 'partnerships', summary: 'Partner with the Media Conclave Series.',
    body: missionBody(brochure.partnerships as Parameters<typeof missionBody>[0]), _status: 'published',
  })
  await ensure('pages', matches('slug', 'volunteer'), {
    title: 'Volunteer', slug: 'volunteer', summary: 'Tell us how you would like to support the Mission’s work.', _status: 'published',
  })
  const navigation = await payload.findGlobal({ slug: 'navigation', depth: 0 })
  const priorLinks = ['/', '/about', '/activities', '/events', '/media', '/news', '/contact']
  const priorLabels = ['Home', 'About', 'Activities', 'Events', 'Media', 'News', 'Contact']
  if (!navigation.links?.length || (navigation.links.length === priorLinks.length &&
    navigation.links.every((link, index) => link.href === priorLinks[index] && link.label === priorLabels[index] && !link.children?.length))) {
    const useDefaultAction = !navigation.actionLabel || (navigation.actionLabel === 'Support Our Mission' && navigation.actionHref === '/support')
    await payload.updateGlobal({ slug: 'navigation', data: { links: defaultNav, ...(useDefaultAction ? { actionLabel: 'Donate Now', actionHref: '/donate' } : {}) } })
  }
  const homepage = await payload.findGlobal({ slug: 'homepage-sections', depth: 0 })
  if (!homepage.sections?.length) await payload.updateGlobal({ slug: 'homepage-sections', data: {
    sections: ['introduction', 'focus', 'conclave', 'upcoming', 'archive', 'gallery', 'impact', 'platforms', 'news', 'support'].map(section => ({
      section: section as NonNullable<typeof homepage.sections>[number]['section'], hidden: false,
    })),
    featuredInitiative: homepage.featuredInitiative || initiative.id,
  } })
  process.stdout.write('Phase 2 content imported. Unverified conclaves, venues, figures and benefits await review.\n')
} finally {
  await payload.destroy()
  await payload.db.pool.end()
}
process.exit(0)
