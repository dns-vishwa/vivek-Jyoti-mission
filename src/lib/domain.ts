export type Lifecycle = 'draft' | 'upcoming' | 'ongoing' | 'completed' | 'cancelled'
export type EventDates = {
  startAt: Date | string
  endAt: Date | string
  registrationOpens?: Date | string | null
  registrationCloses?: Date | string | null
  lifecycle?: Lifecycle | 'auto' | null
  archived?: boolean | null
  published?: boolean
}

export function eventState(event: EventDates, now = new Date()): Lifecycle {
  if (event.published === false) return 'draft'
  if (event.lifecycle && event.lifecycle !== 'auto') return event.lifecycle
  if (now >= new Date(event.endAt)) return 'completed'
  return now >= new Date(event.startAt) ? 'ongoing' : 'upcoming'
}

export function registrationState(event: EventDates, now = new Date()) {
  const status = eventState(event, now)
  if (event.archived || status === 'draft' || status === 'completed' || status === 'cancelled' || now >= new Date(event.endAt)) return 'closed'
  if (event.registrationOpens && now < new Date(event.registrationOpens)) return 'opens-later'
  if (event.registrationCloses && now >= new Date(event.registrationCloses)) return 'closed'
  return 'open'
}

export function youtubeId(input: string) {
  try {
    const url = new URL(input)
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null
    let id = ''
    if (url.hostname === 'youtu.be') id = url.pathname.split('/')[1]
    if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com'].includes(url.hostname)) {
      if (url.pathname === '/watch') id = url.searchParams.get('v') ?? ''
      const match = url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)\/?$/)
      if (match) id = match[1]
    }
    return /^[\w-]{11}$/.test(id) ? id : null
  } catch { return null }
}

export const money = (paise: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: paise % 100 ? 2 : 0 }).format(paise / 100)
export const eventDate = (date: string | Date) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(date))
export const eventTime = (date: string | Date) => new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date(date))
export const slugify = (value: string) => value.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 110).replace(/-$/, '')
export function googleMap(value: string) {
  try {
    const url = new URL(value)
    return url.origin === 'https://www.google.com' && /^\/maps\/embed(?:\/v1\/[\w-]+)?$/.test(url.pathname)
  } catch { return false }
}
