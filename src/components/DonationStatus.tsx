'use client'
import { useEffect, useState } from 'react'
import { money } from '@/lib/domain'

export function DonationStatus({ reference }: { reference: string }) {
  const [status, setStatus] = useState('')
  const [amount, setAmount] = useState(0)
  const [error, setError] = useState('')
  const base = '/api/platform/donations/' + reference
  useEffect(() => {
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined
    let attempts = 0
    async function refresh() {
      try {
        const token = location.hash.slice(1)
        if (token) {
          const grant = await fetch(base + '/access', { signal: controller.signal, method: 'POST',
            headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) })
          if (!grant.ok) throw new Error('This acknowledgement link is unavailable.')
          history.replaceState(history.state, '', location.pathname + location.search)
        }
        const response = await fetch(base, { signal: controller.signal, cache: 'no-store' })
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Could not check the payment.')
        setStatus(data.status)
        setAmount(data.amount)
        if (data.status === 'pending' && ++attempts <= 90) timer = setTimeout(refresh, 5000)
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : 'Could not check the payment.')
      }
    }
    void refresh()
    return () => { controller.abort(); clearTimeout(timer) }
  }, [base])
  return <section className="form-panel" aria-live="polite">
    <h2>{status === 'confirmed' ? 'Thank you for your donation' : 'Donation status'}</h2>
    {status && <p>{reference} · {money(amount)}</p>}
    {error ? <p className="form-error">{error}</p> : status === 'confirmed' ?
      <a className="button button-primary" href={base + '/pdf'}>Download payment acknowledgement</a> :
      <p>{status === 'needs-review' ? 'This payment is being reviewed by the Trust.' : 'Waiting for verified confirmation from the payment provider.'}</p>}
  </section>
}
