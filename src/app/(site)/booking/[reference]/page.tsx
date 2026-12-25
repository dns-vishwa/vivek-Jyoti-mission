import { notFound } from 'next/navigation'
import { BookingStatus } from '@/components/BookingStatus'
import { PageBanner } from '@/components/PublicSections'
import { referencePattern } from '@/lib/validation'

export const metadata = { title: 'Booking Confirmation', robots: { index: false, follow: false }, referrer: 'no-referrer' }

export default async function ConfirmationPage({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params
  if (!referencePattern.test(reference)) notFound()
  return <><PageBanner title="Booking Confirmation" /><div className="wrap section"><BookingStatus reference={reference} /></div></>
}
