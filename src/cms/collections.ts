import { APIError, type CollectionConfig, type CollectionSlug, type Field } from 'payload'
import { editors, managers, never, publicRead, published, roles, superAdmin, canSetRole } from './access'
import { googleMap, slugify, youtubeId } from '../lib/domain'

export const text = (name: string, required = false, maxLength = 240): Field => ({ name, type: 'text', required, maxLength })
export const textarea = (name: string, maxLength = 1800): Field => ({ name, type: 'textarea', maxLength })
export const image = (name: string): Field => ({ name, type: 'upload', relationTo: 'media' })
export const relation = (name: string, relationTo: CollectionSlug, required = false): Field => ({ name, type: 'relationship', relationTo, required, index: true })
const displayOptions = (values: readonly string[]) => values.map(value => ({ value, label: value.replaceAll('-', ' ').replace(/^./, c => c.toUpperCase()) }))
export const select = (name: string, values: readonly string[], defaultValue?: string): Field => ({ name, type: 'select', options: displayOptions(values), defaultValue, required: !!defaultValue })
export const integer = (name: string, min: number, max: number): Field => ({ name, type: 'number', required: true, min, max, validate: (value: number | null | undefined) => Number.isInteger(value) && Number(value) >= min && Number(value) <= max || 'Enter a whole number within the allowed range.' })
export const date = (name: string, required = false): Field => ({ name, type: 'date', required, admin: { date: { pickerAppearance: 'dayAndTime' } } })
export const rich = (name: string): Field => ({ name, type: 'richText' })
export const labeled = (field: Field, label: string, description?: string): Field =>
  ({
    ...field,
    label,
    ...(description
      ? { admin: { ...((field as { admin?: Record<string, unknown> }).admin ?? {}), description } }
      : {}),
  } as Field)
const slug: Field = { name: 'slug', type: 'text', unique: true, index: true, maxLength: 110, admin: { position: 'sidebar' }, validate: (value: string | null | undefined) => !value || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) || 'Use lowercase letters, digits and hyphens.' }
export const seo: Field = { type: 'group', name: 'seo', fields: [text('title'), textarea('description', 320), image('image')] }
export const editAccess = { read: publicRead, create: editors, update: editors, delete: editors }
const auditAccess = { read: managers, create: never, update: never, delete: never }
const auditAdmin = { group: 'Events & Conclaves' }

export const Events: CollectionConfig = {
  slug: 'events',
  labels: { singular: 'Event', plural: 'Manage Events' },
  admin: { group: 'Events & Conclaves', useAsTitle: 'title', preview: data => data.slug ? '/events/' + data.slug + '?preview=1' : null, defaultColumns: ['title', 'startAt', '_status', 'lifecycle', 'archived'] },
  access: { read: published, create: managers, update: managers, delete: never },
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: {
    beforeValidate: [({ data, originalDoc }) => {
      if (!data) return data
      if (!data.slug) data.slug = originalDoc?.slug || (data.title ? slugify(data.title) : undefined)
      if (data._status === 'published' && !data.slug && !originalDoc?.slug) throw new APIError('Enter a URL slug.', 400)
      return data
    }],
    beforeChange: [({ data, originalDoc }) => {
      const merged = { ...originalDoc, ...data }
      if (merged._status === 'published') {
        if (!merged.title || !merged.startAt || !merged.endAt || !merged.venue || !merged.location || !merged.summary || !merged.capacity) throw new APIError('Complete the title, summary, dates, venue, location and capacity before publishing.', 400)
        if (new Date(merged.startAt) >= new Date(merged.endAt)) throw new APIError('End must follow start.', 400)
        if (merged.registrationOpens && merged.registrationCloses && new Date(merged.registrationOpens) >= new Date(merged.registrationCloses)) throw new APIError('Registration closing time must follow opening time.', 400)
        if (merged.registrationCloses && new Date(merged.registrationCloses) > new Date(merged.endAt)) throw new APIError('Registration must close before the event ends.', 400)
        const keys = (merged.questions ?? []).map((question: { key: string }) => question.key)
        if (new Set(keys).size !== keys.length) throw new APIError('Registration question keys must be unique.', 400)
      }
      return data
    }],
  },
  fields: [
    { ...slug, admin: { position: 'sidebar', description: 'Auto-generated from title. Preserve once published.' } },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Event Details',
          fields: [
            labeled(text('title', true), 'Event Title', 'Main title shown on the public event page.'),
            labeled(textarea('summary', 420), 'Short Summary', 'Brief overview shown on event cards and listings.'),
            labeled(rich('description'), 'Full Event Description'),
            labeled(relation('category', 'event-categories'), 'Event Category'),
            labeled(date('startAt', true), 'Start Date & Time'),
            labeled(date('endAt', true), 'End Date & Time'),
            labeled(text('timings'), 'Display Timings', 'Optional schedule text, e.g. 10:00 AM – 4:30 PM.'),
            labeled(text('venue', true), 'Venue Name'),
            labeled(text('location', true), 'City / District / Address'),
            labeled({ ...text('mapsEmbed', false, 1500), validate: (value: string | null | undefined) => !value || googleMap(value) || 'Paste a Google Maps embed URL.' } as Field, 'Google Maps Embed URL', 'Optional Google Maps embed link.'),
            labeled(image('banner'), 'Event Banner Image'),
            labeled(image('thumbnail'), 'Card Thumbnail Image'),
            labeled(text('organiser'), 'Organiser'),
            labeled(relation('initiative', 'initiatives' as CollectionSlug), 'Related Initiative'),
            { name: 'supportingOrganisations', label: 'Supporting Organisations', type: 'relationship', hasMany: true, relationTo: 'partners' as CollectionSlug },
            {
              type: 'collapsible',
              label: 'Bengali Translation (Optional)',
              admin: { initCollapsed: true },
              fields: [
                labeled(text('bengaliTitle'), 'Bengali Title'),
                labeled(textarea('bengaliSummary'), 'Bengali Summary'),
                labeled(rich('bengaliDescription'), 'Bengali Description'),
              ],
            },
          ],
        },
        {
          label: 'Speakers & Agenda',
          fields: [
            { name: 'speakers', label: 'Invited Speakers', type: 'relationship', relationTo: 'speakers', hasMany: true },
            { name: 'speakerContributions', label: 'Speaker Contributions & Designations', type: 'array', fields: [relation('speaker', 'speakers', true), text('designation'), rich('contribution')] },
            { name: 'agenda', label: 'Programme Agenda', type: 'array', fields: [text('time'), text('title', true), textarea('details')] },
          ],
        },
        {
          label: 'Tickets & Registration',
          fields: [
            labeled(date('registrationOpens'), 'Registration Opens'),
            labeled(date('registrationCloses'), 'Registration Closes'),
            labeled(integer('capacity', 1, 100000), 'Total Seat Capacity'),
            { name: 'ticketCategories', label: 'Ticket Categories & Pricing', type: 'join', collection: 'ticket-categories', on: 'event', admin: { description: 'Add free (price 0) or paid ticket categories for this event.' } },
            {
              type: 'collapsible',
              label: 'Custom Registration Questions (Optional)',
              admin: { initCollapsed: true },
              fields: [
                { name: 'questions', label: 'Attendee Questions', type: 'array', maxRows: 8, fields: [
                  { name: 'key', type: 'text', required: true, maxLength: 32, validate: (value: string | null | undefined) => /^[a-z][a-z0-9_]{0,31}$/.test(value ?? '') || 'Use a short lowercase identifier.' },
                  text('label', true), { name: 'required', type: 'checkbox' },
                ] },
              ],
            },
          ],
        },
        {
          label: 'Photo Gallery',
          fields: [
            { name: 'gallery', label: 'Event Photographs', type: 'array', admin: { description: 'Upload or select multiple photographs, add captions, alt text and photo credits.' }, fields: [{ name: 'photo', type: 'upload', relationTo: 'media', required: true }, text('caption'), text('alt'), text('credit'), { name: 'featured', type: 'checkbox' }] },
          ],
        },
        {
          label: 'YouTube Videos',
          fields: [
            { name: 'videos', label: 'YouTube Videos', type: 'array', admin: { description: 'Paste YouTube watch, youtu.be or Shorts URLs. Three or more videos display as a carousel.' }, fields: [text('title'), { name: 'url', type: 'text', required: true, validate: (value: string | null | undefined) => !!value && !!youtubeId(value) || 'Enter a valid HTTPS YouTube video, share or Shorts URL.' }] },
          ],
        },
        {
          label: 'Post-Event Report',
          fields: [
            labeled(rich('postEventReport'), 'Post-Event Summary & Report'),
            { name: 'coverage', label: 'Press & Media Coverage Links', type: 'array', fields: [text('title', true), text('url', true, 1000)] },
            { name: 'updates', label: 'Event Updates & Announcements', type: 'array', fields: [text('title', true), date('date'), textarea('summary')] },
          ],
        },
        {
          label: 'SEO & Publishing',
          fields: [
            labeled(select('lifecycle', ['auto', 'upcoming', 'ongoing', 'completed', 'cancelled'], 'auto'), 'Event Status', 'Set to Completed after the conclave finishes, or leave Auto.'),
            { name: 'archived', label: 'Archive Event', type: 'checkbox', defaultValue: false, admin: { description: 'Remove from active listings. Published event URLs remain accessible.' } },
            { name: 'demonstration', label: 'Sample / Demo Record', type: 'checkbox', defaultValue: false },
            labeled(seo, 'Search & Social Sharing (SEO)'),
          ],
        },
      ],
    },
  ],
}

const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'User', plural: 'Users & Permissions' },
  admin: { group: 'Administration', useAsTitle: 'email' },
  auth: { tokenExpiration: 7200, maxLoginAttempts: 5, lockTime: 900000, cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' } },
  access: {
    admin: ({ req }) => !!req.user,
    create: superAdmin, delete: superAdmin,
    read: ({ req }) => req.user?.role === 'super-admin' || (!!req.user && { id: { equals: req.user.id } }),
    update: ({ req }) => req.user?.role === 'super-admin' || (!!req.user && { id: { equals: req.user.id } }),
  },
  fields: [text('name'), {
    name: 'role', type: 'select', required: true, defaultValue: 'super-admin', options: displayOptions(roles),
    access: { create: canSetRole, update: canSetRole }, saveToJWT: true,
  }],
}

export const collections: CollectionConfig[] = [
  Users, Events,
  { slug: 'event-categories', admin: { group: 'Events & Conclaves', useAsTitle: 'name' }, access: editAccess, fields: [text('name', true), textarea('description')] },
  { slug: 'speakers', labels: { singular: 'Speaker', plural: 'Speakers' }, admin: { group: 'Events & Conclaves', useAsTitle: 'name' }, access: editAccess, fields: [text('name', true), text('designation'), rich('biography'), image('portrait')] },
  { slug: 'media', labels: { singular: 'Media Item', plural: 'Media Library' }, admin: { group: 'Media', useAsTitle: 'filename' }, upload: { mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'], bulkUpload: true }, access: editAccess, fields: [text('alt', true), text('credit'), text('source', false, 1000), { name: 'cloudinaryId', type: 'text', maxLength: 240, admin: { hidden: true } }] },
  { slug: 'ticket-categories', admin: { ...auditAdmin, useAsTitle: 'name', defaultColumns: ['name', 'event', 'pricePaise', 'capacity', 'enabled'] },
    access: { read: managers, create: managers, update: managers, delete: never },
    hooks: { beforeChange: [({ data, originalDoc, operation }) => {
      if (operation === 'update' && originalDoc?.event != null && data.event != null) {
        const id = (item: number | { id: number }) => typeof item === 'object' ? item.id : item
        if (id(data.event) !== id(originalDoc.event)) throw new APIError('Create a new category for a different event.', 400)
      }
      return data
    }] },
    fields: [
      labeled(text('name', true), 'Ticket Tier Name'),
      relation('event', 'events', true),
      labeled(textarea('description'), 'Ticket Description'),
      labeled(integer('pricePaise', 0, 100000000), 'Price in Paise (0 for Free, e.g. 50000 = ₹500)'),
      labeled(integer('capacity', 1, 100000), 'Tier Capacity'),
      labeled(integer('maxPerBooking', 1, 12), 'Max Tickets Per Booking'),
      { name: 'enabled', label: 'Enable Ticket Tier', type: 'checkbox', defaultValue: true },
    ] },
  { slug: 'bookings', labels: { singular: 'Ticket Booking', plural: 'Ticket Bookings' }, admin: { group: 'Events & Conclaves', useAsTitle: 'reference', listSearchableFields: ['reference', 'fullName', 'email', 'phone'] }, access: auditAccess,
    fields: [{ ...text('reference', true), unique: true } as Field, relation('event', 'events', true), relation('category', 'ticket-categories', true),
      text('fullName', true), { name: 'email', type: 'email', required: true }, text('phone', true), integer('quantity', 1, 12), integer('amountPaise', 0, 1200000000),
      select('status', ['pending', 'confirmed', 'expired', 'needs-refund'], 'pending'), date('expiresAt'), { ...text('orderId'), unique: true } as Field,
      { ...text('requestKey', true), unique: true } as Field, { name: 'requestFingerprint', type: 'text', required: true },
      { name: 'accessToken', type: 'text', required: true, hidden: true }, text('eventTitle', true), text('eventVenue', true), date('eventStart', true), text('categoryName', true),
      { name: 'attendees', type: 'json' }, { name: 'answers', type: 'json' }, date('emailSentAt'), date('emailAttemptAt'), date('orderAttemptAt')] },
  { slug: 'tickets', admin: { ...auditAdmin, useAsTitle: 'identifier', listSearchableFields: ['identifier', 'attendeeName'] }, access: auditAccess,
    fields: [{ ...text('identifier', true), unique: true } as Field, relation('booking', 'bookings', true), relation('event', 'events', true), text('attendeeName', true), { name: 'qrToken', type: 'text', required: true, unique: true, hidden: true }, date('checkedInAt'), relation('checkedInBy', 'users')] },
  { slug: 'payments', admin: { ...auditAdmin, useAsTitle: 'providerPaymentId' }, access: auditAccess,
    fields: [{ ...text('providerPaymentId', true), unique: true } as Field, text('providerOrderId', true), relation('booking', 'bookings', true), integer('amountPaise', 0, 1200000000), select('status', ['captured', 'needs-refund', 'refunded', 'failed'], 'captured'), date('capturedAt')] },
  { slug: 'pages', labels: { singular: 'Page', plural: 'Pages' }, admin: { group: 'Content Management', useAsTitle: 'title', preview: data => data.slug ? '/' + data.slug + '?preview=1' : null }, versions: { drafts: true }, access: { ...editAccess, read: published }, fields: [
    text('title', true), { ...slug, required: true } as Field, textarea('summary'), rich('body'), image('banner'),
    { type: 'collapsible', label: 'Bengali Translation (Optional)', admin: { initCollapsed: true }, fields: [rich('bengaliBody')] },
    { type: 'collapsible', label: 'Search & Social Sharing (SEO)', admin: { initCollapsed: true }, fields: [seo] },
  ] },
  { slug: 'announcements', admin: { group: 'Content Management', useAsTitle: 'title' }, access: { ...editAccess, read: managers }, fields: [text('title', true), text('link'), date('startsAt'), date('endsAt'), { name: 'enabled', type: 'checkbox', defaultValue: false }] },
  { slug: 'contact-enquiries', labels: { singular: 'Enquiry', plural: 'Enquiries' }, admin: { group: 'Support & Partnerships', useAsTitle: 'subject', listSearchableFields: ['name', 'email', 'subject'] }, access: { read: managers, create: never, update: managers, delete: superAdmin }, fields: [text('name', true), { name: 'email', type: 'email', required: true }, text('subject', true), textarea('message', 3000), { name: 'resolved', type: 'checkbox' }] },
]
