import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { CheckIn } from '@/components/CheckIn'
import { PageBanner } from '@/components/PublicSections'
import { getEvents } from '@/lib/content'
import { requireStaff } from '@/lib/staff'
import { HttpError } from '@/lib/http'

export const metadata = { title: 'Staff Check-in', robots: { index: false, follow: false } }
export default async function CheckInPage() {
  try { await requireStaff(await headers()) }
  catch (error) {
    if (!(error instanceof HttpError)) throw error
    if (error.status === 401) redirect('/admin/login?redirect=/check-in')
    return <><PageBanner title="Staff Check-in" /><div className="wrap section"><p className="notice">Your account does not have check-in access.</p></div></>
  }
  const events = await getEvents()
  return <><PageBanner title="Staff Check-in" description="Select an event and scan the attendee’s e-ticket." />
    <div className="section wrap"><CheckIn events={events.filter(event => !event.previewOnly && event.lifecycle !== 'cancelled').reverse().map(({ id, title }) => ({ id, title }))} /></div></>
}
