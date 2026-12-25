import { getPayload } from 'payload'
import config from '../src/payload.config'

const payload = await getPayload({ config })
const apply = process.argv.includes('--apply')
try {
  const { docs } = await payload.find({ collection: 'events', depth: 0, pagination: false, limit: 0,
    where: { and: [{ demonstration: { equals: true } }, { _status: { equals: 'published' } }] },
  })
  for (const event of docs) {
    if (apply) await payload.update({ collection: 'events', id: event.id, data: { _status: 'draft' } })
    console.log((apply ? 'Unpublished: ' : 'Would unpublish: ') + event.title)
  }
  console.log(docs.length + ' demonstration events matched. Booking and payment records are retained.')
} finally {
  await payload.destroy()
  await payload.db.pool.end()
}
process.exit(0)
