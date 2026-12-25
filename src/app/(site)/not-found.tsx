import Link from 'next/link'
import { PageBanner } from '@/components/PublicSections'

export default function NotFound() {
  return <><PageBanner title="Page not found" /><section className="wrap section"><Link className="button button-primary" href="/events">Browse events</Link></section></>
}
