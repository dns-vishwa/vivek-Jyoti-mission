import { notFound } from 'next/navigation'
import { BookingForm } from '@/components/BookingForm'
import { PageBanner } from '@/components/PublicSections'
import { availability } from '@/lib/bookings'
import { getEvent } from '@/lib/content'
import { eventDate } from '@/lib/domain'

export const metadata = { title: 'Ticket Booking', robots: { index: false, follow: true } }

export default async function BookPage({ params }: { params: Promise<{ slug: string }> }) {
  const event = await getEvent((await params).slug)
  if (!event) notFound()
  const initial = event.previewOnly ? null : await availability(event.id)
  return <>
    <PageBanner title="Ticket Booking" description={event.title} trail={[{ label: 'Events', href: '/events' }, { label: event.title, href: '/events/' + event.slug }]} />
    <div className="wrap section">
      <section className="form-panel"><h2>Reserve your place</h2><p>{eventDate(event.startAt)} · {event.venue}, {event.location}</p>
        {event.demonstration && <p className="notice">Demonstration event. Use test credentials for payments.</p>}
        {initial ? <BookingForm eventId={event.id} initial={initial} questions={event.questions ?? []} /> : <p className="notice">Booking is unavailable in the sample preview.</p>}
      </section>
    </div>
  </>
}
