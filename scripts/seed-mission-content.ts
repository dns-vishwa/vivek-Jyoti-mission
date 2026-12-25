import { getPayload } from 'payload'
import config from '../src/payload.config'
import { defaults } from '../src/lib/content'
import { eventCategories, missionBody, missionPages } from '../src/lib/mission-content'

async function seedMissionContent() {
  const payload = await getPayload({ config })
  try {
    for (const [slug, page] of Object.entries(missionPages)) {
      const { docs } = await payload.find({ collection: 'pages', where: { slug: { equals: slug } }, draft: true, limit: 1 })
      if (!docs.length) await payload.create({
        collection: 'pages', data: { slug, title: page.title, summary: page.summary, body: missionBody(page.blocks), _status: 'published' },
      })
    }
    for (const name of eventCategories) {
      const { docs } = await payload.find({ collection: 'event-categories', where: { name: { equals: name } }, limit: 1 })
      if (!docs.length) await payload.create({ collection: 'event-categories', data: { name } })
    }
    for (const slug of ['organisation', 'navigation', 'home', 'footer', 'branding'] as const) {
      const current = await payload.findGlobal({ slug, depth: 0 })
      const values = current as unknown as Record<string, unknown>
      const data = Object.fromEntries(Object.entries(defaults[slug]).filter(([key, value]) => {
        const existing = values[key]
        const empty = existing == null || existing === '' || (Array.isArray(existing) && !existing.length)
        return empty && value !== ''
      }))
      if (Object.keys(data).length) await payload.updateGlobal({ slug, data })
    }
  } finally {
    await payload.destroy()
    await payload.db.pool.end()
  }
}

try {
  await seedMissionContent()
  process.stdout.write('Mission copy and event categories are available in Payload.\n', () => process.exit(0))
} catch (error) {
  console.error(error)
  process.exitCode = 1
}
