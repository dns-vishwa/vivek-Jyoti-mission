'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Download } from 'lucide-react'
import { eventDate, eventTime, money } from '@/lib/domain'

type Info = { event: string; date: string; venue: string; category: string; quantity: number; total: number; status: 'pending' | 'confirmed' | 'expired' | 'needs-refund' }

export function BookingStatus({ reference }: { reference: string }) {
  const [record, setRecord] = useState<Info>()
  const [error, setError] = useState('')
  const base = '/api/platform/bookings/' + reference
  useEffect(() => {
    const controller = new AbortController()
    let timeout: number | undefined
    let failures = 0
    const token = location.hash.slice(1)
    async function poll() {
      try {
        const response = await fetch(base, { cache: 'no-store', signal: controller.signal })
        const data = await response.json() as Info & { error?: string }
        if (!response.ok) {
          if (response.status >= 500 && failures++ < 4) {
            timeout = window.setTimeout(poll, 5000)
            return
          }
          setError(data.error || 'Booking is unavailable.')
          return
        }
        failures = 0
        setError('')
        setRecord(data)
        if (data.status === 'pending') timeout = window.setTimeout(poll, 5000)
      } catch {
        if (!controller.signal.aborted && failures++ < 4) timeout = window.setTimeout(poll, 5000)
        else if (!controller.signal.aborted) setError('Connection interrupted. Refresh this page to check your booking.')
      }
    }
    async function start() {
      if (token) {
        try {
          const response = await fetch(base + '/access', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }), signal: controller.signal })
          if (!response.ok) { setError('This private booking link is unavailable.'); return }
          history.replaceState(history.state, '', location.pathname + location.search)
        } catch {
          if (!controller.signal.aborted) setError('Unable to open the booking link. Refresh to try again.')
          return
        }
      }
      await poll()
    }
    void start()
    return () => { controller.abort(); window.clearTimeout(timeout) }
  }, [base])

  const labels = { pending: 'Awaiting verified payment', confirmed: 'Your booking is confirmed', expired: 'The ticket hold has expired', 'needs-refund': 'Payment under review' }
  return <section className="form-panel" aria-live="polite">
    <h2>{record ? labels[record.status] : 'Booking details'}</h2>
    {error && <p className="form-error">{error}</p>}
    {!record && !error && <p>Loading your booking…</p>}
    {record && <>
      <p><strong>{reference}</strong></p>
      <p>{record.event} · {eventDate(record.date)} at {eventTime(record.date)} IST</p>
      <p>{record.venue}</p>
      <p>{record.quantity} × {record.category} · {record.total ? money(record.total) : 'Free registration'}</p>
      {record.status === 'confirmed' && <a href={base + '/pdf'} className="button button-primary">Download PDF tickets <Download size={16} /></a>}
      {record.status === 'pending' && <p>Keep this page open while Razorpay confirms the payment. This page refreshes automatically.</p>}
      {record.status === 'expired' && <p>If you paid, refresh to check for payment reconciliation or contact the Trust with your booking reference.</p>}
      {record.status === 'needs-refund' && <p>Your payment needs review. <Link className="text-link" href="/contact">Contact the Trust</Link> with the booking reference above.</p>}
    </>}
  </section>
}
