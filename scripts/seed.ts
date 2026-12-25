import { getPayload } from 'payload'
import path from 'node:path'
import config from '../src/payload.config'
import { sampleDates, sampleEvents, stock } from '../src/lib/content'

const text = (value: string) => ({
  root: { type: 'root', version: 1, direction: 'ltr' as const, format: '' as const, indent: 0, children: [
    { type: 'paragraph', version: 1, direction: 'ltr', format: '', indent: 0, textFormat: 0, textStyle: '', children: [
      { type: 'text', version: 1, text: value, detail: 0, format: 0, mode: 'normal', style: '' },
    ] },
  ] },
})

async function seed() {
  if (process.env.DEMO_CONTENT !== 'true') throw new Error('Set DEMO_CONTENT=true to seed demonstration events.')
  const payload = await getPayload({ config })
  const credits = {
    parliament: '',
    saffron: '',
    aarti: '',
    ceremony: '',
  }
  try {
    const files = await Promise.all(Object.entries(stock).map(async ([key, item]) => {
      const filename = key === 'parliament' ? 'vivekananda-parliament.webp' : key === 'saffron' ? 'vivekananda-saffron.webp' : key + '.webp'
      const { docs: [existing] } = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1 })
      return [key, existing ?? await payload.create({
        collection: 'media', data: { alt: item.alt },
        filePath: path.resolve('public/images', filename),
      })] as const
    }))
    const media = Object.fromEntries(files)
    for (const sample of sampleEvents) {
      const { docs: [existing] } = await payload.find({ collection: 'events', where: { slug: { equals: sample.slug } }, limit: 1 })
      if (existing && !existing.demonstration) continue
      const { docs: [category] } = await payload.find({ collection: 'event-categories', where: { name: { equals: sample.category } }, limit: 1 })
      const kind = category ?? await payload.create({ collection: 'event-categories', data: { name: sample.category } })
      const dates = sampleDates(sample)
      const mediaId = sample.image ? media[sample.image]?.id : undefined
      const event = existing ?? await payload.create({ collection: 'events', data: {
        ...dates, title: sample.title, slug: sample.slug, summary: sample.summary, category: kind.id,
        venue: sample.venue, location: sample.location, demonstration: true, lifecycle: 'auto', capacity: 100,
        description: text(sample.summary + ' This is demonstration content, with a sample schedule and venue.'),
        banner: mediaId, thumbnail: mediaId, _status: 'published',
        registrationCloses: dates.startAt, organiser: 'Vivek Jyoti Mission Public Charitable Trust',
      } })
      const options = [{ name: 'General', pricePaise: Number(sample.price), capacity: 75, maxPerBooking: 6 }]
      if (sample.price) options.push({ name: 'Premium', pricePaise: 125000, capacity: 25, maxPerBooking: 4 })
      for (const option of options) {
        const { totalDocs } = await payload.find({ collection: 'ticket-categories', where: {
          and: [{ event: { equals: event.id } }, { name: { equals: option.name } }],
        }, limit: 1 })
        if (!totalDocs) await payload.create({ collection: 'ticket-categories', data: { ...option, event: event.id, enabled: true } })
      }
    }
    console.log('Demonstration events are available in the CMS and public calendar.')
  } finally { await payload.destroy() }
}

void seed().catch(error => { console.error(error); process.exitCode = 1 })
