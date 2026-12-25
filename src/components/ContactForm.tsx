'use client'

import { useState, type FormEvent } from 'react'
import { ArrowRight } from 'lucide-react'

export function ContactForm({ subject }: { subject?: string }) {
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setSending(true)
    setStatus('')
    try {
      const response = await fetch('/api/platform/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))),
      })
      if (!response.ok) throw new Error((await response.json()).error || 'The enquiry could not be sent.')
      setSent(true)
      form.reset()
      setStatus('Your enquiry has been received.')
    } catch (error) {
      setSent(false)
      setStatus(error instanceof Error ? error.message : 'The enquiry could not be sent.')
    } finally { setSending(false) }
  }
  return <form className="form-fields" onSubmit={submit}>
    <div className="form-row"><label>Full name<input name="name" minLength={2} maxLength={120} required autoComplete="name" /></label>
      <label>Email address<input name="email" type="email" required autoComplete="email" /></label></div>
    <label>Subject<input name="subject" defaultValue={subject} minLength={3} maxLength={160} required /></label>
    <label>Message<textarea name="message" required minLength={10} maxLength={3000} /></label>
    <label className="form-trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    {status && <p className={sent ? 'form-success' : 'form-error'} role="status">{status}</p>}
    <button type="submit" className="button button-primary" disabled={sending}>{sending ? 'Sending…' : 'Send enquiry'} <ArrowRight size={16} /></button>
  </form>
}
