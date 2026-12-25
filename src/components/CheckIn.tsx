'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Camera, ScanLine } from 'lucide-react'
import type { IScannerControls } from '@zxing/browser'

export function CheckIn({ events }: { events: { id: number; title: string }[] }) {
  const [event, setEvent] = useState(events[0]?.id ?? 0)
  const [token, setToken] = useState('')
  const [camera, setCamera] = useState(false)
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)
  const [busy, setBusy] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  const scanner = useRef<IScannerControls>(null)

  useEffect(() => {
    if (!camera || !video.current) return
    let alive = true
    const preview = video.current
    void import('@zxing/browser').then(async ({ BrowserQRCodeReader }) => {
      if (!alive) return
      const reader = new BrowserQRCodeReader()
      const controls = await reader.decodeFromConstraints({ video: { facingMode: { ideal: 'environment' } }, audio: false }, preview, (result, _, active) => {
        if (!alive || !result) return
        active.stop()
        setToken(result.getText())
        setCamera(false)
      })
      if (alive) scanner.current = controls
      else controls.stop()
    }).catch(() => {
      if (alive) {
        setSuccess(false)
        setMessage('Camera unavailable. Check camera permissions or enter the code manually.')
        setCamera(false)
      }
    })
    return () => { alive = false; scanner.current?.stop(); scanner.current = null }
  }, [camera])

  async function submit(form: FormEvent) {
    form.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const response = await fetch('/api/platform/check-in', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event, token }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Check-in could not be recorded.')
      setSuccess(true)
      setMessage(result.attendee_name + ' checked in · ' + result.identifier)
      setToken('')
    } catch (error) {
      setSuccess(false)
      setMessage(error instanceof Error ? error.message : 'Check-in unavailable.')
    } finally { setBusy(false) }
  }

  if (!events.length) return <p className="notice">Publish an event to begin check-in.</p>
  return <form className="form-panel form-fields" onSubmit={submit}>
    <label>Event<select value={event} onChange={change => setEvent(Number(change.target.value))}>{events.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
    {camera && <video ref={video} className="camera-view" autoPlay playsInline muted aria-label="QR scanner camera preview" />}
    <button type="button" className="button button-outline" onClick={() => { setMessage(''); setCamera(!camera) }}><Camera size={18} /> {camera ? 'Stop camera' : 'Scan QR code'}</button>
    <label>Ticket QR code<input value={token} onChange={change => setToken(change.target.value)} autoComplete="off" maxLength={60} required /></label>
    <button type="submit" className="button button-primary" disabled={busy || !token}><ScanLine size={18} /> {busy ? 'Recording…' : 'Record check-in'}</button>
    {message && <p className={success ? 'form-success' : 'form-error'} role="status">{message}</p>}
  </form>
}
