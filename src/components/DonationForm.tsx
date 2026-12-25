'use client'
import { useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { loadCheckout } from '@/lib/checkout-client'
import { money } from '@/lib/domain'

export function DonationForm({ presets }: { presets: number[] }) {
  const router = useRouter()
  const [rupees, setRupees] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const request = useRef({ body: '', key: '' })
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    const fields = new FormData(event.currentTarget)
    const body = { ...Object.fromEntries(fields), rupees: Number(fields.get('rupees')), anonymous: fields.has('anonymous') }
    const encoded = JSON.stringify(body)
    if (encoded !== request.current.body) request.current = { body: encoded, key: crypto.randomUUID() }
    try {
      const response = await fetch('/api/platform/donations', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...body, key: request.current.key }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Donation checkout is unavailable.')
      const destination = '/donate/' + result.reference
      if (!result.checkout) { router.push(destination); return }
      await loadCheckout()
      if (!window.Razorpay) throw new Error('Payment checkout is unavailable.')
      const checkout = result.checkout
      new window.Razorpay({
        key: checkout.key, order_id: checkout.order, amount: checkout.amount, currency: 'INR', name: 'Vivek Jyoti Mission',
        prefill: { name: checkout.name, email: checkout.email, contact: checkout.phone },
        handler: () => router.push(destination), modal: { ondismiss: () => setBusy(false) }, theme: { color: '#873b25' },
      }).open()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Donation checkout is unavailable.')
      setBusy(false)
    }
  }
  return <form className="form-panel form-fields" onSubmit={submit}>
    <h2>Donate online</h2>
    <div className="button-row">{presets.map(amount => <button type="button" className="button button-outline" key={amount} aria-pressed={Number(rupees) === amount} onClick={() => setRupees(String(amount))}>{money(amount * 100)}</button>)}</div>
    <label>Amount in rupees<input name="rupees" type="number" min={1} max={1000000} step={1} required value={rupees} onChange={event => setRupees(event.target.value)} /></label>
    <label>Full name<input name="name" autoComplete="name" minLength={2} maxLength={120} required /></label>
    <label>Email address<input type="email" name="email" autoComplete="email" maxLength={254} required /></label>
    <label>Phone number (optional)<input type="tel" name="phone" autoComplete="tel" maxLength={20} /></label>
    <label>Donation purpose (optional)<input name="purpose" maxLength={220} /></label>
    <label className="choice-label"><input type="checkbox" name="anonymous" />Keep my name private if donor recognition is offered</label>
    <label className="form-trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    {error && <p role="alert" className="form-error">{error}</p>}
    <button className="button button-primary" disabled={busy}>{busy ? 'Preparing checkout…' : 'Continue to Razorpay'}</button>
  </form>
}
