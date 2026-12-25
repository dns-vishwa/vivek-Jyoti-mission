import { notFound } from 'next/navigation'
import { DonationStatus } from '@/components/DonationStatus'
import { PageBanner } from '@/components/PublicSections'

export const metadata = { title: 'Donation acknowledgement', robots: { index: false, follow: false }, referrer: 'no-referrer' }
export default async function Page({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params
  if (!/^VJD-[A-F0-9]{24}$/.test(reference)) notFound()
  return <><PageBanner title="Donation acknowledgement" /><div className="wrap section"><DonationStatus reference={reference} /></div></>
}
