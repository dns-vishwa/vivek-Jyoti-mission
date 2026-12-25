import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, test } from 'node:test'
import { getPayload, type Payload } from 'payload'
import config from '../../src/payload.config'

let payload: Payload
before(async () => {
  assert.ok(process.env.PAYLOAD_SECRET && process.env.DATABASE_URL, 'Use a migrated test database and set a test Payload secret.')
  payload = await getPayload({ config })
})
after(async () => { await payload?.destroy() })

test('Payload preserves event links through drafts, revisions, archives and unpublishing', async () => {
  let id: number | undefined
  try {
    const title = 'Lifecycle test ' + randomUUID()
    const event = await payload.create({ collection: 'events', data: {
      title, summary: 'Local integration test fixture.', lifecycle: 'auto', capacity: 5,
      startAt: '2032-01-01T01:00:00Z', endAt: '2032-01-01T05:00:00Z',
      venue: 'Fixture hall', location: 'Test district', _status: 'published',
    } })
    id = event.id
    assert.equal(event.slug, title.toLowerCase().replaceAll(' ', '-'))
    const revision = await payload.update({ collection: 'events', id, data: { title: 'New event title' }, draft: true })
    assert.equal(revision.slug, event.slug)
    assert.equal((await payload.findByID({ collection: 'events', id })).title, event.title)
    const saved = await payload.update({ collection: 'events', id, data: { title: 'New event title', archived: true, _status: 'published' } })
    assert.equal(saved.slug, event.slug)
    assert.equal(saved.archived, true)
    const visible = await payload.find({ collection: 'events', where: { slug: { equals: event.slug } }, overrideAccess: false })
    assert.equal(visible.totalDocs, 1)
    await payload.update({ collection: 'events', id, data: { _status: 'draft' } })
    assert.equal((await payload.find({ collection: 'events', where: { slug: { equals: event.slug } }, overrideAccess: false })).totalDocs, 0)
  } finally {
    if (id) await payload.delete({ collection: 'events', id })
  }
})

test('check-in and content accounts cannot read booking records', async () => {
  for (const role of ['check-in', 'content-editor'] as const) {
    await assert.rejects(payload.find({
      collection: 'bookings', overrideAccess: false,
      user: { id: 0, collection: 'users', role, email: 'fixture@example.invalid', updatedAt: '', createdAt: '' },
    }), /not allowed|forbidden/i)
  }
})
