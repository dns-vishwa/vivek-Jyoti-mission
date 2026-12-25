import type { MetadataRoute } from 'next'
import { editorialSlugs, getEditorial } from '@/lib/editorial'
import { cms, dbAvailable, getEvents, siteURL } from '@/lib/content'

export const dynamic = 'force-dynamic'
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const root = (path: string) => new URL(path, siteURL).toString()
  const events = await getEvents()
  let entries: { slug?: string | null }[] = []
  if (await dbAvailable()) {
    try {
      entries = (await (await cms()).find({ collection: 'pages', where: { _status: { equals: 'published' } }, pagination: false, limit: 0 })).docs
    } catch (error) {
      if (process.env.NODE_ENV === 'production') throw error
    }
  }
  const paths = new Set(['/', '/about', '/vision-mission', '/activities', '/events', '/media', '/news', '/support', '/donate', '/partnerships', '/volunteer', '/gallery', '/contact', ...entries.flatMap(page => page.slug ? ['/' + page.slug] : [])])
  const editorial = await Promise.all(Object.entries(editorialSlugs).map(async ([section, collection]) =>
    (await getEditorial(collection, 0)).flatMap(entry => entry.slug ? [{
      url: root(section === 'initiatives' && entry.slug === 'media-conclave' ? '/media-conclave' : '/' + section + '/' + entry.slug),
      lastModified: entry.updatedAt || undefined,
    }] : []),
  ))
  return [...editorial.flat(), ...Array.from(paths, path => ({ url: root(path) })), ...events.filter(event => !event.demonstration).map(event => ({ url: root('/events/' + event.slug), lastModified: event.updatedAt || undefined }))]
}
