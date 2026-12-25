import { imageURL } from '@/lib/content'
import type { Media } from '@/payload-types'
import { youtubeId } from '@/lib/domain'
import { MediaGallery, VideoCarousel } from './MediaGallery'

type MediaEntry = { id: number; title: string; gallery?: { photo: number | Pick<Media, 'url' | 'alt' | 'credit' | 'filename' | 'width' | 'height'>; alt?: string | null; caption?: string | null; credit?: string | null; featured?: boolean | null }[] | null; videos?: { url: string; title?: string | null }[] | null }
export function EventMedia({ event, grouped = false, groupKey }: { event: MediaEntry; grouped?: boolean; groupKey?: string }) {
  const photos = (event.gallery ?? []).flatMap(entry => {
    if (typeof entry.photo !== 'object' || !entry.photo) return []
    const src = imageURL(entry.photo, 680)
    return src ? [{ src, full: imageURL(entry.photo, 1600) || src, alt: entry.alt || entry.photo.alt || '', caption: entry.caption || '', featured: entry.featured }] : []
  })
  const videos = (event.videos ?? []).flatMap((entry, index) => {
    const id = youtubeId(entry.url)
    return id ? [{ id, title: entry.title || event.title + ' · Video ' + (index + 1) }] : []
  })
  return <>
    {photos.length > 0 && <section className="section" id={groupKey ? 'gallery-' + groupKey : grouped ? 'gallery-' + event.id : 'gallery'}><h2>Photo gallery</h2><MediaGallery photos={photos} /></section>}
    {videos.length > 0 && <section className="section" id={groupKey ? 'videos-' + groupKey : grouped ? 'videos-' + event.id : 'videos'}><h2>Video highlights</h2><VideoCarousel videos={videos} /></section>}
  </>
}
