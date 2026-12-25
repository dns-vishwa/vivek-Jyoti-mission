'use client'
import { useState, type FormEvent, type ReactNode } from 'react'

export function CommunityForm({ kind, children }: { kind: 'partnership' | 'volunteer'; children: ReactNode }) {
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (sending) return
    setSending(true)
    setMessage('')
    setSent(false)
    try {
      const fields = new FormData(form)
      const body = { ...Object.fromEntries(fields), ...(kind === 'partnership' ?
        { category: fields.get('category') ? Number(fields.get('category')) : null } : { interests: fields.getAll('interests') }) }
      const response = await fetch('/api/platform/' + kind, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      })
      if (!response.ok) throw new Error((await response.json()).error || 'Submission failed.')
      setSent(true)
      setMessage(kind === 'partnership' ? 'Your partnership enquiry has been received.' : 'Your volunteer application has been received.')
      form.reset()
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Submission failed.') }
    finally { setSending(false) }
  }
  return <form className="form-panel form-fields" onSubmit={submit}>
    {children}
    <label className="form-trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    {message && <p role="status" className={sent ? 'form-success' : 'form-error'}>{message}</p>}
    <button className="button button-primary" disabled={sending}>{sending ? 'Sending…' : 'Send ' + (kind === 'partnership' ? 'enquiry' : 'application')}</button>
  </form>
}
