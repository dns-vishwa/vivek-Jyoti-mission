'use client'

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, LockKeyhole } from 'lucide-react'
import { loadCheckout } from '@/lib/checkout-client'
import { money } from '@/lib/domain'

type Option = { id: number; name: string; description?: string; price: number; max: number; remaining: number }
type Availability = { state: string; categories: Option[] }
type Question = { key: string; label: string; required?: boolean | null }
type Checkout = { order: string; key: string; amount: number; name: string; email: string; phone: string }

export function BookingForm({ eventId, initial, questions }: { eventId: number; initial: Availability; questions: Question[] }) {
  const router = useRouter()
  const [available, setAvailable] = useState(initial)
  const [categoryId, setCategoryId] = useState(initial.categories.find(item => item.remaining > 0)?.id ?? 0)
  const [quantity, setQuantity] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const request = useRef<{ key: string; payload: string } | null>(null)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const category = available.categories.find(item => item.id === categoryId)
  const max = Math.min(category?.max ?? 0, category?.remaining ?? 0)
  const refresh = useCallback(async () => {
    try {
      const response = await fetch('/api/platform/availability/' + eventId, { cache: 'no-store' })
      if (response.ok) setAvailable(await response.json() as Availability)
    } catch { /* The booking request rechecks availability. */ }
  }, [eventId])
  useEffect(() => {
    const timer = window.setInterval(() => { if (!request.current) void refresh() }, 15000)
    return () => window.clearInterval(timer)
  }, [refresh])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || checkoutOpen) return
    setBusy(true)
    setError('')
    const fields = new FormData(event.currentTarget)
    const fullName = String(fields.get('fullName') ?? '')
    const body = {
      eventId, categoryId, fullName, email: String(fields.get('email') ?? ''), phone: String(fields.get('phone') ?? ''),
      attendees: Array.from({ length: quantity }, (_, index) => index === 0 ? fullName : String(fields.get('attendee-' + index) ?? '')),
      answers: Object.fromEntries(questions.map(question => [question.key, String(fields.get('question-' + question.key) ?? '')])),
    }
    const payload = JSON.stringify(body)
    if (request.current?.payload !== payload) request.current = { payload, key: crypto.randomUUID() }
    try {
      const response = await fetch('/api/platform/bookings', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, key: request.current.key }),
      })
      const result = await response.json() as { error?: string; reference?: string; checkout?: Checkout }
      if (!response.ok || !result.reference) {
        if (response.status === 400 || /too few|unavailable|registration is closed/i.test(result.error ?? '')) {
          request.current = null
          void refresh()
        }
        throw new Error(result.error || 'Booking could not be started.')
      }
      const path = '/booking/' + result.reference
      if (!result.checkout) { router.push(path); return }
      const checkout = result.checkout
      await loadCheckout()
      if (!window.Razorpay) throw new Error('Payment checkout is unavailable. Please retry.')
      setCheckoutOpen(true)
      new window.Razorpay({
        key: checkout.key, order_id: checkout.order, amount: checkout.amount, currency: 'INR', name: 'Vivek Jyoti Mission',
        prefill: { name: checkout.name, email: checkout.email, contact: checkout.phone },
        handler: () => router.push(path),
        modal: { ondismiss: () => { setCheckoutOpen(false); setError('Checkout was closed. You can resume while your hold is active.') } },
        theme: { color: '#873b25' },
      }).open()
    } catch (failure) {
      setCheckoutOpen(false)
      setError(failure instanceof Error ? failure.message : 'Something interrupted checkout. Please retry.')
    } finally { setBusy(false) }
  }

  if (available.state !== 'open' || !available.categories.some(option => option.remaining > 0) && !request.current) {
    return <p className="notice" role="status">{available.state === 'open' ? 'Tickets are sold out.' : 'Registration is currently closed.'}</p>
  }
  return <form className="form-fields" onSubmit={submit}>
    <div className="form-row">
      <label>Ticket category<select required value={categoryId || ''} onChange={event => { setCategoryId(Number(event.target.value)); setQuantity(1) }}>
        <option value="" disabled>Select a category</option>
        {available.categories.map(option => <option key={option.id} value={option.id} disabled={!option.remaining}>{option.name} · {option.price ? money(option.price) : 'Free'} · {option.remaining ? option.remaining + ' available' : 'Sold out'}</option>)}
      </select></label>
      <label>Number of attendees<select value={quantity} onChange={event => setQuantity(Number(event.target.value))} required>
        {Array.from({ length: Math.max(1, max, quantity) }, (_, index) => <option key={index} value={index + 1} disabled={index + 1 > max}>{index + 1}</option>)}
      </select></label>
    </div>
    {category?.description && <p>{category.description}</p>}
    <label>Full name<input name="fullName" autoComplete="name" minLength={2} maxLength={120} required /></label>
    <div className="form-row">
      <label>Email address<input type="email" name="email" autoComplete="email" maxLength={254} required /></label>
      <label>Phone number<input type="tel" name="phone" autoComplete="tel" minLength={7} maxLength={20} required /></label>
    </div>
    {quantity > 1 && <fieldset><legend>Additional attendees</legend>{Array.from({ length: quantity - 1 }, (_, index) => <label key={index}>Attendee {index + 2} full name<input name={'attendee-' + (index + 1)} minLength={2} maxLength={120} required /></label>)}</fieldset>}
    {questions.map(question => <label key={question.key}>{question.label}<input name={'question-' + question.key} maxLength={500} required={!!question.required} /></label>)}
    <p className="notice"><strong>Total</strong> · {category?.price ? money(category.price * quantity) : 'Free registration'}</p>
    <p>See the <Link className="text-link" href="/privacy-policy">Privacy Policy</Link> and <Link className="text-link" href="/cancellation-refund">Cancellation & Refund Policy</Link>.</p>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button type="submit" className="button button-primary" disabled={busy || checkoutOpen || (!request.current && quantity > max)}>
      {busy ? 'Preparing booking…' : category?.price ? 'Continue to Razorpay' : 'Confirm registration'} {category?.price ? <LockKeyhole size={15} /> : <ArrowRight size={16} />}
    </button>
  </form>
}
