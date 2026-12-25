import { cache } from 'react'
import type { Where } from 'payload'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import type { Activity, Article, Initiative, Partner } from '@/payload-types'
import { cms, dbAvailable, getSettings, imageURL, siteURL } from './content'
import { conclaveContent, focusAreas, missionBody } from './mission-content'

export const editorialSlugs = { activities: 'activities', news: 'articles', initiatives: 'initiatives' } as const
export type EditorialSection = keyof typeof editorialSlugs
export type EditorialCollection = typeof editorialSlugs[EditorialSection]
const visible: Where = { _status: { equals: 'published' } }
const configured = () => Boolean(process.env.DATABASE_URL && process.env.PAYLOAD_SECRET)

const activityGalleries: Record<string, { featured: string; alt: string; items: { url: string; alt: string; caption: string; featured?: boolean }[] }> = {
  'thought-conclaves': {
    featured: '/images/conclaves/c1/c1-hall-overview.webp',
    alt: 'Inaugural Media Conclave at Swami Vivekananda’s Ancestral House, Simla Para',
    items: [
      ...conclaveContent.historicalEditions[0].gallery.slice(0, 4),
      ...conclaveContent.historicalEditions[1].gallery.slice(0, 2),
    ],
  },
  'rishi-krishi-parampara-to-scientific-farming': {
    featured: '/images/conclaves/c3/c3-panel-stage.webp',
    alt: 'Agricultural & Scientific Farming Conclave at Bharat Sabha Hall, Kolkata',
    items: conclaveContent.historicalEditions[2].gallery.slice(0, 6),
  },
  'societal-transformation': {
    featured: '/images/conclaves/c2/c2-session-hall.webp',
    alt: 'Swamijir Barite Mayer Katha — Nari Shakti dialogue at Simla Para',
    items: conclaveContent.historicalEditions[1].gallery,
  },
}

const fallbackActivities = (): Activity[] => focusAreas.map((area, index) => {
  const mediaSet = activityGalleries[area.slug]
  return {
    id: -(index + 1),
    title: area.title,
    bengaliTitle: area.bengaliTitle,
    slug: area.slug,
    summary: area.description,
    featuredImage: mediaSet
      ? ({ id: -(50 + index), url: mediaSet.featured, alt: mediaSet.alt, updatedAt: '', createdAt: '' } as Activity['featuredImage'])
      : undefined,
    gallery: mediaSet?.items.map((item, gIdx) => ({
      id: `act-gal-${index}-${gIdx}`,
      photo: { id: -(300 + index * 10 + gIdx), url: item.url, alt: item.alt, updatedAt: '', createdAt: '' },
      caption: item.caption,
      alt: item.alt,
      featured: item.featured ?? gIdx === 0,
    })),
    body: missionBody([{ paragraph: area.description }]),
    displayOrder: index + 1,
    _status: 'published',
    createdAt: '',
    updatedAt: '',
  }
})

const fallbackPartners = (): Partner[] => conclaveContent.forces.map((force, index) => ({
  id: -(index + 1),
  name: force.name,
  description: force.description,
  website: force.website,
  relationship: force.relationship as Partner['relationship'],
  socialLinks: [
    ...('secondaryHref' in force && force.secondaryHref ? [{ id: 'sec-' + index, label: force.secondaryLabel, href: force.secondaryHref }] : []),
    ...('subscribeHref' in force && force.subscribeHref ? [{ id: 'sub-' + index, label: 'Subscribe to SwadesiTV', href: force.subscribeHref }] : []),
  ],
  displayOrder: index + 1,
  _status: 'published',
  createdAt: '',
  updatedAt: '',
}))

const fallbackInitiatives = (): Initiative[] => [{
  id: -1,
  title: conclaveContent.title,
  slug: 'media-conclave',
  message: conclaveContent.coreMessage,
  summary: conclaveContent.subhead,
  body: missionBody([
    { heading: 'Why This Conclave?' },
    { paragraph: conclaveContent.conceptNote },
  ]),
  organisations: fallbackPartners(),
  _status: 'published',
  createdAt: '',
  updatedAt: '',
}]

type EditorialDocMap = {
  activities: Activity
  articles: Article
  initiatives: Initiative
}

function fallbackCollection<T extends EditorialCollection>(collection: T): EditorialDocMap[T][] {
  if (collection === 'activities') return fallbackActivities() as EditorialDocMap[T][]
  if (collection === 'initiatives') return fallbackInitiatives() as EditorialDocMap[T][]
  return []
}

export const getEditorial = cache(async <T extends EditorialCollection>(collection: T, limit = 100): Promise<EditorialDocMap[T][]> => {
  if (!(await dbAvailable())) return fallbackCollection(collection)
  try {
    const docs = (await (await cms()).find({
      collection, where: visible, overrideAccess: false, limit, pagination: limit !== 0, depth: 1,
      sort: collection === 'articles' ? '-publicationDate' : collection === 'activities' ? 'displayOrder' : '-updatedAt',
    })).docs as EditorialDocMap[T][]
    return docs.length ? docs : fallbackCollection(collection)
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return fallbackCollection(collection)
  }
})

export const getEditorialEntry = cache(async <T extends EditorialCollection>(collection: T, slug: string, preview = false): Promise<EditorialDocMap[T] | undefined> => {
  if (!(await dbAvailable())) return preview ? undefined : fallbackCollection(collection).find(item => item.slug === slug)
  try {
    const payload = await cms()
    const user = preview ? (await payload.auth({ headers: await headers() })).user : null
    const allowed = !!user && ['super-admin', 'content-editor', 'event-manager'].includes(user.role)
    if (preview && !allowed) return undefined
    const doc = (await payload.find({
      collection, overrideAccess: false, user: allowed ? user : undefined, draft: allowed, depth: 2, limit: 1,
      where: allowed ? { slug: { equals: slug } } : { and: [visible, { slug: { equals: slug } }] },
    })).docs[0] as EditorialDocMap[T] | undefined
    return doc ?? (!preview ? fallbackCollection(collection).find(item => item.slug === slug) : undefined)
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return preview ? undefined : fallbackCollection(collection).find(item => item.slug === slug)
  }
})

export async function contentMetadata(path: string, entry: Awaited<ReturnType<typeof getEditorialEntry>>, preview = false): Promise<Metadata> {
  if (!entry) return { robots: { index: false, follow: false } }
  const { branding, shareImage } = await getSettings()
  const title = entry.seo?.title || entry.title
  const description = entry.seo?.description || entry.summary || branding.seoDescription
  const image = typeof entry.seo?.image === 'object' && entry.seo.image ? entry.seo.image :
    typeof entry.featuredImage === 'object' && entry.featuredImage ? entry.featuredImage : shareImage
  const images = [new URL(imageURL(image, 1200) || '/images/share.jpg', siteURL).href]
  return { title, description, alternates: { canonical: path }, openGraph: { url: path, title, description, images },
    twitter: { card: 'summary_large_image', title, description, images }, robots: preview ? { index: false, follow: false } : undefined }
}

export async function getRoadmap() {
  if (!(await dbAvailable())) return []
  try {
    return (await (await cms()).find({ collection: 'district-roadmap', overrideAccess: false, sort: 'displayOrder', limit: 100, depth: 1 })).docs
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return []
  }
}
export async function getPartners() {
  if (!(await dbAvailable())) return fallbackPartners()
  try {
    const docs = (await (await cms()).find({ collection: 'partners', overrideAccess: false, where: visible, sort: 'displayOrder', limit: 100 })).docs
    return docs.length ? docs : fallbackPartners()
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return fallbackPartners()
  }
}
export async function getStatistics() {
  if (!(await dbAvailable())) return []
  try {
    return (await (await cms()).find({ collection: 'impact-statistics', overrideAccess: false, sort: 'displayOrder', limit: 50 })).docs
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return []
  }
}
export async function getSponsorshipCategories() {
  if (!(await dbAvailable())) return []
  try {
    return (await (await cms()).find({ collection: 'sponsorship-categories', overrideAccess: false, sort: 'displayOrder', limit: 100 })).docs
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return []
  }
}
export async function getEnquiryCategories() {
  const defaultEnquiryOptions = [
    ...conclaveContent.sponsorshipTiers.map((tier, index) => ({ id: index + 1, name: tier.name })),
    ...conclaveContent.specialisedPartners.map((partner, index) => ({ id: index + 5, name: partner.name })),
  ]
  if (!(await dbAvailable())) return defaultEnquiryOptions
  try {
    const { docs } = await (await cms()).find({
      collection: 'sponsorship-categories', overrideAccess: true, where: { enquiriesOpen: { equals: true } },
      select: { name: true }, sort: 'displayOrder', depth: 0, limit: 100,
    })
    return docs.length ? docs.map(({ id, name }) => ({ id, name })) : defaultEnquiryOptions
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return defaultEnquiryOptions
  }
}
export const getHomeSections = cache(async () => {
  if (!(await dbAvailable())) return null
  try {
    return await (await cms()).findGlobal({ slug: 'homepage-sections', overrideAccess: false, depth: 2 })
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return null
  }
})
