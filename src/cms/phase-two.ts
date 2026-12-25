import { APIError, type CollectionConfig, type CollectionSlug, type Field, type GlobalConfig, type Where } from 'payload'
import { editors, managers, never, publicRead, published, superAdmin } from './access'
import { date, editAccess, image, integer, labeled, relation, rich, select, seo, text, textarea } from './collections'
import { slugify, youtubeId } from '../lib/domain'

const links = (name: string): Field => ({ name, type: 'array', fields: [text('label', true), text('href', true, 1000)] })
const toggle = (name: string): Field => ({ name, type: 'checkbox', defaultValue: false })
const many = (name: string, collection: string): Field => ({ name, type: 'relationship', relationTo: collection as CollectionSlug, hasMany: true })
const to = (name: string, collection: string) => relation(name, collection as CollectionSlug)
const email: Field = { name: 'email', type: 'email', required: true }
const gallery: Field = { name: 'gallery', type: 'array', fields: [
  { name: 'photo', type: 'upload', relationTo: 'media', required: true }, text('caption'), text('alt'), text('credit'), toggle('featured'),
] }
const videos: Field = { name: 'videos', type: 'array', fields: [
  text('title'), { name: 'url', type: 'text', required: true, validate: (value?: string | null) => !!value && !!youtubeId(value) || 'Enter a valid HTTPS YouTube video or Shorts URL.' },
] }

const versioned: Pick<CollectionConfig, 'versions' | 'access' | 'hooks'> = {
  versions: { drafts: true, maxPerDoc: 20 },
  access: { ...editAccess, read: published },
  hooks: {
    beforeValidate: [({ data, originalDoc }) => {
      if (!data) return data
      if (!data.slug) data.slug = originalDoc?.slug || (data.title ? slugify(data.title) : undefined)
      if (data._status === 'published' && !data.slug) throw new APIError('A URL slug is required.', 400)
      return data
    }],
  },
}
const editorialFields: Field[] = [
  text('title', true), { name: 'slug', type: 'text', unique: true, index: true, maxLength: 110, admin: { position: 'sidebar', description: 'Auto-generated from title. Preserve once published.' },
    validate: (value?: string | null) => !value || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) || 'Use lowercase letters, digits and hyphens.' },
  textarea('summary', 500), image('featuredImage'), rich('body'),
  {
    type: 'collapsible',
    label: 'Bengali Translation (Optional)',
    admin: { initCollapsed: true },
    fields: [text('bengaliTitle'), rich('bengaliBody')],
  },
  gallery, videos,
  {
    type: 'collapsible',
    label: 'Search & Social Sharing (SEO)',
    admin: { initCollapsed: true },
    fields: [seo],
  },
]
export const newsCategories = ['mission-updates', 'event-announcements', 'media-coverage', 'education', 'social-initiatives', 'agriculture-and-farmers', 'press-releases'] as const
export const roadmapStatuses = ['proposed', 'confirmed', 'registration-open', 'completed', 'postponed', 'cancelled'] as const
export const relationshipTypes = ['presenter', 'supporting-organisation', 'media-partner', 'sponsor', 'collaborator', 'digital-platform'] as const
export const volunteerInterests = ['Education and literacy', 'Event volunteering', 'Cultural programmes', 'Community service', 'Media and communications', 'Agricultural initiatives'] as const

export const phaseTwoCollections: CollectionConfig[] = [
  { ...versioned, slug: 'activities', labels: { singular: 'Activity', plural: 'Activities' }, admin: { group: 'Content Management', useAsTitle: 'title', preview: data => data.slug ? '/activities/' + data.slug + '?preview=1' : null }, fields: [
    ...editorialFields, many('relatedEvents', 'events'), many('relatedNews', 'articles'), integer('displayOrder', 0, 9999),
  ] },
  { ...versioned, slug: 'initiatives', admin: { group: 'Content Management', useAsTitle: 'title', preview: data => data.slug ? '/initiatives/' + data.slug + '?preview=1' : null }, fields: [
    ...editorialFields, text('message'), many('featuredEvents', 'events'), many('organisations', 'partners'),
  ] },
  { ...versioned, slug: 'articles', labels: { singular: 'News Article', plural: 'News & Updates' },
    admin: { group: 'Content Management', useAsTitle: 'title', defaultColumns: ['title', 'publicationDate', 'category', '_status'], preview: data => data.slug ? '/news/' + data.slug + '?preview=1' : null }, fields: [
      ...editorialFields, text('author'), date('publicationDate'), select('category', newsCategories, 'mission-updates'),
      to('relatedActivity', 'activities'), relation('relatedEvent', 'events'), text('externalSource', false, 1000),
    ] },
  { slug: 'district-roadmap', admin: { group: 'Events & Conclaves', useAsTitle: 'district' }, access: {
    ...editAccess, read: ({ req }) => req.user && req.user.role !== 'check-in' ? true : { publiclyVisible: { equals: true } },
  }, fields: [
    text('district', true), text('proposedVenue'), textarea('locationDescription'), image('featuredImage'), date('confirmedDate'),
    select('status', roadmapStatuses, 'proposed'), relation('relatedEvent', 'events'), integer('displayOrder', 0, 9999), toggle('publiclyVisible'),
  ] },
  { slug: 'partners', labels: { singular: 'Partner or Sponsor', plural: 'Partners & Sponsors' },
    admin: { group: 'Support & Partnerships', useAsTitle: 'name' }, access: { ...editAccess, read: published }, versions: { drafts: true },
    fields: [text('name', true), image('logo'), textarea('description'), text('website', false, 1000), links('socialLinks'),
      select('relationship', relationshipTypes, 'digital-platform'), to('relatedInitiative', 'initiatives'), relation('relatedEvent', 'events'),
      integer('displayOrder', 0, 9999)] },
  { slug: 'sponsorship-categories', admin: { group: 'Support & Partnerships', useAsTitle: 'name' },
    access: { ...editAccess, read: ({ req }) => req.user && req.user.role !== 'check-in' ? true : { publiclyVisible: { equals: true } } },
    fields: [text('name', true), textarea('description'), { name: 'benefits', type: 'array', fields: [text('benefit', true, 550)] }, integer('displayOrder', 0, 9999), toggle('enquiriesOpen'), toggle('publiclyVisible')] },
  { slug: 'impact-statistics', admin: { group: 'Support & Partnerships', useAsTitle: 'label' },
    access: { ...editAccess, read: ({ req }) => req.user && req.user.role !== 'check-in' ? true : {
      and: [{ publiclyVisible: { equals: true } }, { verified: { equals: true } }, { measuredAt: { exists: true } }, { source: { exists: true } }] as Where[],
    } },
    hooks: { beforeChange: [({ data, originalDoc }) => {
      const item = { ...originalDoc, ...data }
      if (item.publiclyVisible && (!item.verified || !item.measuredAt || !item.source?.trim())) throw new APIError('Confirm verification, source and measurement date before showing this statistic.', 400)
      return data
    }] },
    fields: [text('label', true), text('value', true), text('unit'), text('source'), date('measuredAt'), toggle('verified'), toggle('publiclyVisible'), integer('displayOrder', 0, 9999)] },
  { slug: 'partnership-enquiries', admin: { group: 'Support & Partnerships', useAsTitle: 'organisation' }, access: { read: managers, create: never, update: managers, delete: superAdmin },
    fields: [text('organisation', true), text('contact', true), email, text('phone', true), to('category', 'sponsorship-categories'), text('district'), textarea('message', 3000), select('status', ['new', 'in-review', 'closed'], 'new'), date('notifiedAt'), date('notificationAttemptAt')] },
  { slug: 'volunteer-applications', admin: { group: 'Support & Partnerships', useAsTitle: 'name' }, access: { read: managers, create: never, update: managers, delete: superAdmin },
    fields: [text('name', true), email, text('phone'), { name: 'interests', type: 'json', required: true }, textarea('message', 1800), select('status', ['new', 'in-review', 'closed'], 'new')] },
  { slug: 'donations', labels: { singular: 'Donation', plural: 'Donations' }, admin: { group: 'Support & Partnerships', useAsTitle: 'reference', listSearchableFields: ['reference', 'name', 'email'] },
    access: { read: superAdmin, create: never, update: never, delete: never },
    fields: [
      { ...text('reference', true), unique: true } as Field, text('name', true), email, text('phone'), text('purpose'), toggle('anonymous'),
      integer('amountPaise', 100, 100000000), select('status', ['pending', 'confirmed', 'needs-review'], 'pending'),
      { ...text('orderId'), unique: true } as Field, { ...text('paymentId'), unique: true } as Field,
      { ...text('requestKey', true), unique: true } as Field, text('requestFingerprint', true),
      { name: 'accessToken', type: 'text', required: true, hidden: true },
      date('orderAttemptAt'), date('capturedAt'), date('emailSentAt'), date('emailAttemptAt'),
      { name: 'capturedAmountPaise', type: 'number' }, text('capturedCurrency'),
    ],
  },
]

export const homeSections = ['introduction', 'focus', 'conclave', 'upcoming', 'archive', 'gallery', 'impact', 'platforms', 'news', 'support'] as const
export const phaseTwoGlobals: GlobalConfig[] = [
  { slug: 'homepage-sections', label: 'Featured Events & Homepage Sections', admin: { group: 'Content Management' }, access: { read: publicRead, update: editors }, fields: [
    { name: 'sections', label: 'Homepage Section Visibility & Headings', type: 'array', fields: [select('section', homeSections, 'introduction'), text('heading'), textarea('description'), text('linkLabel'), text('linkHref'), toggle('hidden')] },
    labeled(many('featuredEvents', 'events'), 'Featured Events'),
    labeled(many('focusActivities', 'activities'), 'Featured Activities'),
    labeled(many('featuredArticles', 'articles'), 'Featured News Articles'),
    labeled(to('featuredInitiative', 'initiatives'), 'Featured Initiative'),
    labeled(text('supportLabel'), 'Support CTA Label'),
    labeled(text('supportHref'), 'Support CTA Link'),
    labeled(text('partnerLabel'), 'Partnership CTA Label'),
    labeled(text('partnerHref'), 'Partnership CTA Link'),
    gallery, videos,
  ] },
  { slug: 'donation-settings', label: 'Donation Information', admin: { group: 'Administration' }, access: { read: superAdmin, update: superAdmin }, fields: [
    labeled(toggle('bankVerified'), 'Enable Verified Bank Transfer Details'),
    labeled(text('accountName'), 'Verified Account Name'),
    labeled(text('accountNumber'), 'Verified Bank Account Number'),
    labeled(text('accountType'), 'Account Type'),
    labeled(text('ifsc'), 'IFSC Code'),
    labeled(text('branch'), 'Branch Name'),
    labeled(textarea('branchAddress'), 'Branch Address'),
    labeled(toggle('upiVerified'), 'Enable Verified UPI Transfers'),
    labeled(text('upiId'), 'Verified UPI ID'),
    labeled(text('upiPayee'), 'Verified UPI Payee Name'),
    labeled(toggle('onlineApproved'), 'Enable Online Razorpay Donations'),
    { name: 'presetAmounts', label: 'Preset Donation Amounts (INR)', type: 'array', fields: [integer('rupees', 1, 1000000)] },
  ], hooks: { beforeChange: [({ data, originalDoc }) => {
    const item = { ...originalDoc, ...data }
    if (item.bankVerified && (!item.accountName?.trim() || !/^\d{6,24}$/.test(item.accountNumber ?? '') || !item.accountType?.trim() ||
      !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(item.ifsc ?? '') || !item.branch?.trim() || !item.branchAddress?.trim())) {
      throw new APIError('Enter the verified account name, number, type, IFSC, branch and address before enabling bank transfers.', 400)
    }
    if (item.upiVerified && (!/^[\w.-]+@[\w.-]+$/.test(item.upiId ?? '') || !item.upiPayee?.trim())) throw new APIError('Enter the verified UPI ID and payee before enabling UPI.', 400)
    return data
  }] } },
]
