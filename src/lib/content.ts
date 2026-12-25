import net from 'node:net'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'
import { headers } from 'next/headers'
import config from '@payload-config'
import type { Event, Media, Page } from '@/payload-types'
import { googleMap } from './domain'
import { conclaveContent, mediaPlatforms, missionBody, missionTagline, vision } from './mission-content'

export const trustName = 'Vivek Jyoti Mission Public Charitable Trust'
export const siteURL = process.env.SITE_URL ?? 'http://localhost:3000'
export const demoEnabled = process.env.DEMO_CONTENT === 'true' || (process.env.NODE_ENV !== 'production' && !process.env.DATABASE_URL)
export const configured = () => !!(process.env.DATABASE_URL && process.env.PAYLOAD_SECRET)

let dbProbe: { ok: boolean; at: number } | null = null
export async function dbAvailable(): Promise<boolean> {
  if (!configured()) return false
  if (process.env.NODE_ENV === 'production') return true
  const now = Date.now()
  if (dbProbe && now - dbProbe.at < (dbProbe.ok ? 30000 : 10000)) return dbProbe.ok
  const ok = await new Promise<boolean>(resolve => {
    try {
      const parsed = new URL(process.env.DATABASE_URL!)
      const host = parsed.hostname || '127.0.0.1'
      const port = Number(parsed.port || 5432)
      const socket = net.createConnection({ host, port })
      const finish = (reachable: boolean) => {
        socket.removeAllListeners()
        socket.destroy()
        resolve(reachable)
      }
      socket.setTimeout(350)
      socket.once('connect', () => finish(true))
      socket.once('timeout', () => finish(false))
      socket.once('error', () => finish(false))
    } catch {
      resolve(true)
    }
  })
  dbProbe = { ok, at: now }
  return ok
}

export const cms = async () => {
  if (!(await dbAvailable())) throw new Error('Database unreachable in local development.')
  return getPayload({ config })
}
export const defaultNav: { label: string; href: string; children?: { label: string; href: string }[] }[] = [
  { label: 'Home', href: '/' }, { label: 'About Us', href: '/about' }, { label: 'Our Activities', href: '/activities' },
  { label: 'Events & Conclaves', href: '/events', children: [
    { label: 'Upcoming Events', href: '/events#upcoming-events' }, { label: 'Media Conclave Series', href: '/media-conclave' }, { label: 'Past Events', href: '/events#past-events' },
  ] },
  { label: 'Media Gallery', href: '/gallery' }, { label: 'News & Updates', href: '/news' },
  { label: 'Support Us', href: '/support', children: [
    { label: 'Donate', href: '/donate' }, { label: 'Sponsorship & Partnerships', href: '/partnerships' }, { label: 'Volunteer', href: '/volunteer' },
  ] }, { label: 'Contact Us', href: '/contact' },
]
export const policyLinks = [
  { label: 'Privacy Policy', href: '/privacy-policy' }, { label: 'Terms & Conditions', href: '/terms' },
  { label: 'Cancellation & Refund Policy', href: '/cancellation-refund' },
]
export const defaults = {
  organisation: {
    name: trustName, shortName: 'Vivek Jyoti Mission', bengaliName: 'বিবেক জ্যোতি মিশন', tagline: missionTagline,
    description: 'Inspired by Swami Vivekananda, the Trust promotes education, literacy, empowerment, meaningful dialogue and social transformation.',
    email: '', phone: '', address: '', partnershipEmail: 'vivekjyoticommunications@gmail.com', socialLinks: mediaPlatforms,
  },
  navigation: { links: defaultNav, actionLabel: 'Donate Now', actionHref: '/donate' },
  home: {
    heroEyebrow: 'Spirituality • Nationalism • Service', heroTitle: 'Building Narratives', heroAccent: 'for a Conscious Bharat',
    heroStatement: 'One Nation • One Culture • One Consciousness • One Future',
    heroPlatforms: mediaPlatforms.slice(0, 2),
    heroDescription: 'Our mission is to nurture an enlightened, compassionate and progressive society inspired by the ideals of Swami Vivekananda.',
    primaryLabel: 'Know Our Mission', primaryHref: '/vision-mission', secondaryLabel: 'Explore Our Activities', secondaryHref: '/activities',
    eventsTitle: 'Latest Conclave', eventsDescription: 'Explore thought conclaves, literacy programmes, and community activities.',
    aboutTitle: 'Education, Empowerment and Service',
    aboutDescription: 'Vivek Jyoti Mission Public Charitable Trust is a public charitable initiative dedicated to building an enlightened, informed, value-driven and compassionate society.',
    visionTitle: 'Our Vision', vision,
    missionTitle: 'Our Mission', mission: 'To promote literacy, quality education, meaningful dialogue, Indian heritage, community empowerment and sustainable, scientific farming.',
    galleryTitle: 'In Pictures & Film', galleryDescription: 'Explore photographs and videos from past gatherings.',
    ctaTitle: 'Support Our Mission', ctaDescription: 'Help promote education, literacy, empowerment, meaningful dialogue and social transformation.', ctaLabel: 'Ways to Support', ctaHref: '/support',
  },
  footer: { description: 'Let us stand together to nurture knowledge, dialogue and service for a better, enlightened society.', links: policyLinks, copyright: trustName },
  branding: { seoTitle: 'Vivek Jyoti Mission', seoDescription: 'Inspired by Swami Vivekananda, Vivek Jyoti Mission promotes literacy, education, thought conclaves, community empowerment and scientific farming.' },
}

export const missionPortrait = {
  url: '/images/vivekananda-saffron.webp',
  alt: 'Swami Vivekananda in saffron turban and robes',
  width: 920,
  height: 1339,
}

export const missionSignedPortrait = {
  url: '/images/vivekananda.webp',
  alt: 'Swami Vivekananda archival portrait, 1893',
  width: 720,
  height: 988,
}

export const missionParliamentPhoto = {
  url: '/images/vivekananda-parliament.webp',
  alt: 'Swami Vivekananda at the World’s Parliament of Religions, September 1893',
  width: 1200,
  height: 843,
}

const demoMedia = {
  aarti: { url: '/images/aarti.webp', alt: 'Evening Ganga Aarti lamps', credit: '' },
  ceremony: { url: '/images/ceremony.webp', alt: 'Traditional oil lamps and ceremonial gathering', credit: '' },
}
export const stock = demoMedia
export const sampleEvents = [
  { slug: 'bharat-seva-conclave', title: 'Bharat Seva Conclave', category: 'National Thought Conclaves', summary: 'An upcoming conclave uniting thinkers, educators, monks and community leaders around service, culture and national consciousness.', venue: 'To be announced', location: 'Kolkata, West Bengal', image: null, day: 18, month: 0, hours: 10, price: 0, isDemo: false },
] as const

export function sampleDates(sample: typeof sampleEvents[number], now = new Date()) {
  const first = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1 + sample.month, sample.day, sample.hours - 5, -30))
  return { startAt: first.toISOString(), endAt: new Date(first.getTime() + 6 * 3600000).toISOString() }
}
type PublicMedia = Pick<Media, 'url' | 'alt' | 'credit' | 'filename' | 'width' | 'height'>
export type PublicEvent = Omit<Event, 'banner' | 'thumbnail' | 'category' | 'gallery' | 'seo'> & {
  banner?: PublicMedia | null
  thumbnail?: PublicMedia | null
  categoryName?: string
  gallery?: { photo: PublicMedia; caption?: string | null; alt?: string | null; credit?: string | null; featured?: boolean | null }[] | null
  seo?: { title?: string | null; description?: string | null; image?: PublicMedia | null } | null
  previewOnly?: boolean
}
const mediaDoc = (value: number | Media | null | undefined) => value && typeof value === 'object' ? value : null
const documentedConclaves = (): PublicEvent[] =>
  conclaveContent.historicalEditions
    .filter(edition => edition.gallery.length > 0)
    .map((edition, idx) => {
      const heroPhoto = {
        url: edition.banner,
        alt: edition.gallery[0]?.alt || edition.theme,
        credit: '',
        filename: edition.slug + '.webp',
        width: 1440,
        height: 960,
      }
      return {
        id: -(100 + idx),
        slug: edition.slug,
        title: edition.theme,
        bengaliTitle: edition.bengaliTitle,
        summary: edition.summary,
        description: missionBody([{ paragraph: edition.summary }]),
        startAt: edition.startAt,
        endAt: edition.endAt,
        venue: edition.venue,
        location: edition.location,
        organiser: trustName,
        initiative: -1,
        _status: 'published',
        demonstration: false,
        previewOnly: true,
        capacity: 200,
        updatedAt: '',
        createdAt: '',
        archived: false,
        lifecycle: 'completed',
        categoryName: edition.category,
        banner: heroPhoto,
        thumbnail: heroPhoto,
        speakerContributions: edition.speakers.map((sp, sIdx) => ({
          id: `sp-${idx}-${sIdx}`,
          speaker: {
            id: -(200 + idx * 10 + sIdx),
            name: sp.name,
            designation: sp.designation || null,
            updatedAt: '',
            createdAt: '',
          },
          designation: sp.designation || null,
          contribution: missionBody([{ paragraph: sp.summary }]),
        })),
        gallery: edition.gallery.map(item => ({
          photo: { url: item.url, alt: item.alt, credit: '', filename: item.url.split('/').pop() || '', width: 1440, height: 960 },
          caption: item.caption,
          alt: item.alt,
          featured: item.featured ?? false,
        })),
      }
    })

const preview = (): PublicEvent[] => [
  ...documentedConclaves(),
  ...sampleEvents.map((sample, index) => ({
    ...sample,
    ...sampleDates(sample),
    id: -(index + 1),
    _status: 'published' as const,
    demonstration: sample.isDemo,
    previewOnly: true,
    capacity: 100,
    updatedAt: '',
    createdAt: '',
    archived: false,
    lifecycle: 'auto' as const,
    categoryName: sample.category,
    banner: sample.image ? demoMedia[sample.image] : null,
    thumbnail: sample.image ? demoMedia[sample.image] : null,
    gallery: [],
  })),
]

function publicEvent(event: Event): PublicEvent {
  return {
    ...event,
    categoryName: typeof event.category === 'object' ? event.category?.name : undefined,
    banner: mediaDoc(event.banner), thumbnail: mediaDoc(event.thumbnail),
    gallery: event.gallery?.flatMap(entry => {
      const photo = mediaDoc(entry.photo)
      return photo ? [{ ...entry, photo }] : []
    }),
    seo: event.seo ? { ...event.seo, image: mediaDoc(event.seo.image) } : null,
    mapsEmbed: event.mapsEmbed && googleMap(event.mapsEmbed) ? event.mapsEmbed : null,
  }
}

const publicWhere: Where = { _status: { equals: 'published' } }
export async function getEvents() {
  const fallbackUpcoming = preview().filter(e => !e.demonstration || demoEnabled)
  if (!(await dbAvailable())) return [...documentedConclaves(), ...fallbackUpcoming]
  try {
    const payload = await cms()
    const result = await payload.find({ collection: 'events', where: publicWhere, pagination: false, limit: 0, depth: 1, sort: 'startAt' })
    const cmsDocs = result.docs.filter(event => event.slug && (demoEnabled || !event.demonstration)).map(publicEvent)
    const slugs = new Set(cmsDocs.map(doc => doc.slug))
    const missingReal = documentedConclaves().filter(item => !slugs.has(item.slug))
    return [...cmsDocs, ...missingReal]
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return [...documentedConclaves(), ...fallbackUpcoming]
  }
}

export async function previewUser() {
  if (!(await dbAvailable())) return null
  try {
    const { user } = await (await cms()).auth({ headers: await headers() })
    return user && ['super-admin', 'event-manager', 'content-editor'].includes(user.role) ? user : null
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return null
  }
}

export const getEvent = cache(async (slug: string, draft = false) => {
  const documented = !draft ? documentedConclaves().find(event => event.slug === slug) ?? null : null
  if (!(await dbAvailable())) return documented ?? (!draft && demoEnabled ? preview().find(event => event.slug === slug) ?? null : null)
  try {
    const payload = await cms()
    const user = draft ? await previewUser() : null
    if (draft && !user) return null
    const { docs: [event] } = await payload.find({ collection: 'events', overrideAccess: false, user: user ?? undefined, draft,
      where: draft ? { slug: { equals: slug } } : { and: [publicWhere, { slug: { equals: slug } }] }, depth: 2, limit: 1 })
    return event && (draft || demoEnabled || !event.demonstration) ? publicEvent(event) : documented
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return documented ?? (!draft && demoEnabled ? preview().find(event => event.slug === slug) ?? null : null)
  }
})

export const getPage = cache(async (slug: string, draft = false): Promise<Page | undefined> => {
  if (!(await dbAvailable())) return undefined
  try {
    const payload = await cms()
    const user = draft ? await previewUser() : null
    if (draft && !user) return undefined
    const { docs } = await payload.find({ collection: 'pages', overrideAccess: false, user: user ?? undefined, draft,
      where: draft ? { slug: { equals: slug } } : { and: [publicWhere, { slug: { equals: slug } }] }, depth: 1, limit: 1 })
    return docs[0]
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return undefined
  }
})

export async function getAnnouncements(limit = 20) {
  if (!(await dbAvailable())) return []
  try {
    const now = new Date().toISOString()
    const { docs } = await (await cms()).find({ collection: 'announcements', limit, sort: '-updatedAt', where: { and: [
      { enabled: { equals: true } },
      { or: [{ startsAt: { exists: false } }, { startsAt: { less_than_equal: now } }] },
      { or: [{ endsAt: { exists: false } }, { endsAt: { greater_than: now } }] },
    ] } })
    return docs
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return []
  }
}

export const getSettings = cache(async () => {
  const emptySettings = { ...defaults, heroImage: null as Media | null, aboutImage: null as Media | null, logo: null as Media | null, shareImage: null as Media | null, announcement: null as { title: string; link?: string | null } | null }
  if (!(await dbAvailable())) return emptySettings
  try {
    const payload = await cms()
    const [organisation, navigation, home, footer, branding, announcements] = await Promise.all([
      payload.findGlobal({ slug: 'organisation' }), payload.findGlobal({ slug: 'navigation' }), payload.findGlobal({ slug: 'home' }),
      payload.findGlobal({ slug: 'footer' }), payload.findGlobal({ slug: 'branding' }), getAnnouncements(1),
    ])
    const merge = <T extends object>(fallback: T, values: object): T => Object.assign({}, fallback, Object.fromEntries(Object.entries(values).filter(([, value]) => value != null && value !== '' && (!Array.isArray(value) || value.length > 0))))
    return {
      organisation: merge(defaults.organisation, organisation),
      navigation: merge(defaults.navigation, navigation),
      home: merge(defaults.home, home),
      footer: merge(defaults.footer, footer),
      branding: merge(defaults.branding, branding),
      heroImage: mediaDoc(home.heroImage), aboutImage: mediaDoc(home.aboutImage), logo: mediaDoc(branding.logo),
      shareImage: mediaDoc(branding.defaultShareImage), announcement: announcements[0] ?? null,
    }
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return emptySettings
  }
})

export function safeHref(value: string | null | undefined, fallback = '/') {
  if (!value) return fallback
  if (/^\/(?![\/\\])/.test(value) && !/[\\\s]/.test(value)) return value
  try { return new URL(value).protocol === 'https:' ? value : fallback } catch { return fallback }
}

export function imageURL(media: PublicMedia | null | undefined, width?: number) {
  const url = media?.url
  if (!url) return ''
  if (width && url.startsWith('https://res.cloudinary.com/') && url.includes('/image/upload/')) {
    return url.replace('/image/upload/', `/image/upload/c_limit,w_${width}/`)
  }
  return url
}
