import { after } from 'next/server'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { beginDonation, donationInput, donationOptions, donationReference, findDonation, recordDonationCapture } from '@/lib/donations'
import { donationPDF, sendDonationAcknowledgement, sendPartnershipAlert } from '@/lib/phase-two-delivery'
import { partnershipInput, savePartnership, saveVolunteer, volunteerInput } from '@/lib/community'
import { availability, checkIn, findBooking, reserve, recordCapture } from '@/lib/bookings'
import { db } from '@/lib/db'
import { sendConfirmation, ticketPDF } from '@/lib/delivery'
import { HttpError, json, parseJSON, privateJSON, rateLimit, rawBody, route, sameOrigin, secureEqual } from '@/lib/http'
import { capturedWebhook, paymentOrder, validWebhook } from '@/lib/razorpay'
import { requireStaff } from '@/lib/staff'
import { bookingInput, contactInput, referencePattern, tokenPattern, validate } from '@/lib/validation'

type Context = { params: Promise<{ operation: string[] }> }
const bookingCookie = (reference: string) => 'vjm-' + reference
async function grantAccess(reference: string, token: string, kind = 'bookings') {
  const jar = await cookies()
  jar.set(bookingCookie(reference), token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' && process.env.SITE_URL?.startsWith('https:'), path: '/api/platform/' + kind + '/' + reference, maxAge: 365 * 86400 })
}
function confirmAfterResponse(id: number) {
  after(async () => {
    try { await sendConfirmation(id) }
    catch { console.error('Booking confirmation delivery will be retried') }
  })
}

async function privateBooking(reference: string) {
  if (!referencePattern.test(reference)) throw new HttpError(404, 'Booking not found.')
  const token = (await cookies()).get(bookingCookie(reference))?.value
  if (!token || !tokenPattern.test(token)) throw new HttpError(401, 'Open the private link from your confirmation email.')
  const booking = await findBooking(reference, token)
  if (!booking) throw new HttpError(404, 'Booking not found.')
  return booking
}

function exportCSV(filename: string, columns: string[], rows: Record<string, unknown>[]) {
  function escape(value: unknown) {
    let field = value instanceof Date ? value.toISOString() : String(value ?? '')
    if (/^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/u.test(field)) field = "'" + field
    return '"' + field.replaceAll('"', '""') + '"'
  }
  const csv = [columns, ...rows.map(row => Object.values(row))].map(row => row.map(escape).join(',')).join('\r\n')
  return new Response('\uFEFF' + csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Cache-Control': 'no-store',
    'Content-Disposition': `attachment; filename="${filename}"` } })
}

function retryAfter(action: () => Promise<unknown>) {
  after(() => action().catch(() => { console.error('Delivery queued for retry') }))
}

export const GET = (req: Request, context: Context) => route(async () => {
  const [operation, arg, action] = (await context.params).operation
  if (operation === 'availability' && /^[1-9]\d{0,8}$/.test(arg ?? '')) {
    await rateLimit(req, 'availability', 300)
    return privateJSON(await availability(Number(arg)))
  }
  if (operation === 'bookings' && arg) {
    await rateLimit(req, action === 'pdf' ? 'ticket-download' : 'booking-status', action === 'pdf' ? 60 : 300)
    const booking = await privateBooking(arg)
    if (action === 'pdf') {
      if (booking.status !== 'confirmed') throw new HttpError(409, 'Tickets are available after confirmation.')
      return new Response(new Uint8Array(await ticketPDF(booking)), { headers: {
        'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${booking.reference}.pdf"`, 'Cache-Control': 'no-store',
      } })
    }
    return privateJSON({
      reference: booking.reference, event: booking.event_title, venue: booking.event_venue, date: booking.event_start,
      category: booking.category_name, quantity: Number(booking.quantity), total: Number(booking.amount_paise),
      status: booking.status === 'pending' && booking.expires_at && booking.expires_at <= new Date() ? 'expired' : booking.status,
    })
  }
  if (operation === 'donations' && arg && donationReference.test(arg)) {
    await rateLimit(req, 'donations-read', 100)
    const token = (await cookies()).get(bookingCookie(arg))?.value
    const donation = token && tokenPattern.test(token) ? await findDonation(arg, token) : undefined
    if (!donation) throw new HttpError(401, 'Open the private link from the donation acknowledgement.')
    if (action === 'pdf') {
      if (donation.status !== 'confirmed') throw new HttpError(409, 'A captured payment is required.')
      return new Response(new Uint8Array(await donationPDF(donation)), { headers: {
        'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${donation.reference}.pdf"`, 'Cache-Control': 'no-store',
      } })
    }
    return privateJSON({ status: donation.status, reference: donation.reference, amount: Number(donation.amount_paise) })
  }
  if (operation === 'donation-export') {
    const user = await requireStaff(req.headers, true)
    if (user.role !== 'super-admin') throw new HttpError(403, 'Financial access is restricted to super administrators.')
    const { rows } = await db.query(`select reference, name, email, phone, purpose, anonymous, amount_paise, status,
      order_id, payment_id, captured_amount_paise, captured_currency, captured_at from donations order by id desc`)
    return exportCSV('donations.csv', ['Reference', 'Donor', 'Email', 'Phone', 'Purpose', 'Anonymous recognition', 'Amount (paise)',
      'Status', 'Order ID', 'Payment ID', 'Captured amount (paise)', 'Captured currency', 'Captured at'], rows)
  }
  if (operation === 'attendee-export') {
    await requireStaff(req.headers, true)
    const eventParam = new URL(req.url).searchParams.get('event')
    const event = eventParam ? validate(z.coerce.number().int().positive(), eventParam) : null
    const { rows } = await db.query(`select b.reference, b.event_title, b.category_name, t.identifier, t.attendee_name,
      b.email, b.phone, t.checked_in_at from tickets t join bookings b on b.id=t.booking_id
      where ($1::integer is null or b.event_id=$1) order by b.id,t.id`, [event])
    return exportCSV('attendees.csv', ['Booking', 'Event', 'Category', 'Ticket', 'Attendee', 'Email', 'Phone', 'Checked in'], rows)
  }
  throw new HttpError(404, 'This endpoint does not exist.')
})

export const POST = (req: Request, context: Context) => route(async () => {
  const [operation, arg, action] = (await context.params).operation
  if (operation === 'razorpay-webhook') {
    const raw = await rawBody(req, 256000)
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET ?? ''
    if (!validWebhook(raw, req.headers.get('x-razorpay-signature') ?? '', secret)) throw new HttpError(401, 'Invalid webhook signature.')
    const body = parseJSON(raw)
    if (typeof body !== 'object' || !body || !('event' in body)) throw new HttpError(400, 'Invalid webhook.')
    if (body.event !== 'payment.captured') return privateJSON({ received: true })
    const payment = validate(capturedWebhook, body).payload.payment.entity
    const booking = await recordCapture(payment)
    if (booking?.status === 'confirmed') confirmAfterResponse(booking.id)
    if (!booking) {
      const donation = await recordDonationCapture(payment)
      if (!donation) throw new HttpError(503, 'Order is awaiting reconciliation.')
      if (donation.status === 'confirmed') retryAfter(() => sendDonationAcknowledgement(donation.id))
    }
    return privateJSON({ received: true })
  }
  if (operation === 'maintenance') {
    const secret = process.env.MAINTENANCE_SECRET
    if (!secret || !secureEqual(req.headers.get('authorization') ?? '', 'Bearer ' + secret)) throw new HttpError(401, 'Unauthorised.')
    await db.query("update bookings set status='expired',updated_at=now() where status='pending' and expires_at<=now()")
    await db.query("delete from app_rate_limits where bucket < extract(epoch from now() - interval '1 day')")
    const { rows } = await db.query<{ id: number }>("select id from bookings where status='confirmed' and email_sent_at is null and (email_attempt_at is null or email_attempt_at<now()-interval '5 minutes') order by id limit 6")
    const [donations, partnerships] = await Promise.all([
      db.query<{ id: number }>("select id from donations where status='confirmed' and email_sent_at is null and (email_attempt_at is null or email_attempt_at<now()-interval '5 minutes') order by id limit 6"),
      db.query<{ id: number }>("select id from partnership_enquiries where notified_at is null and (notification_attempt_at is null or notification_attempt_at<now()-interval '5 minutes') order by id limit 6"),
    ])
    const sent = await Promise.allSettled([
      ...rows.map(row => sendConfirmation(row.id)), ...donations.rows.map(row => sendDonationAcknowledgement(row.id)),
      ...partnerships.rows.map(row => sendPartnershipAlert(row.id)),
    ])
    return privateJSON({ queued: sent.length, delivered: sent.filter(result => result.status === 'fulfilled' && result.value).length })
  }

  sameOrigin(req)
  if (operation === 'donations' && !arg) {
    await rateLimit(req, 'donations-write', 15, 300)
    if (!(await donationOptions()).online) throw new HttpError(503, 'Online donations are currently unavailable.')
    const donation = await beginDonation(validate(donationInput, await json(req)))
    await grantAccess(donation.reference, donation.access_token, 'donations')
    return privateJSON({ reference: donation.reference, checkout: donation.status === 'pending' ? {
      order: donation.order_id, key: process.env.RAZORPAY_KEY_ID, amount: Number(donation.amount_paise),
      name: donation.name, email: donation.email, phone: donation.phone,
    } : null })
  }
  if (operation === 'donations' && action === 'access' && donationReference.test(arg ?? '')) {
    await rateLimit(req, 'donation-access', 35, 300)
    const { token } = validate(z.object({ token: z.string().regex(tokenPattern) }), await json(req))
    if (!(await findDonation(arg, token))) throw new HttpError(404, 'Donation not found.')
    await grantAccess(arg, token, 'donations')
    return privateJSON({ authorised: true })
  }
  if (operation === 'partnership' || operation === 'volunteer') {
    await rateLimit(req, operation, 12, 300)
    const body = await json(req)
    if (operation === 'partnership') {
      const id = await savePartnership(validate(partnershipInput, body))
      retryAfter(() => sendPartnershipAlert(id))
    } else await saveVolunteer(validate(volunteerInput, body))
    return privateJSON({ received: true }, 201)
  }
  if (operation === 'bookings' && !arg) {
    await rateLimit(req, 'reserve', 30, 300)
    const booking = await reserve(validate(bookingInput, await json(req)))
    await grantAccess(booking.reference, booking.access_token)
    if (booking.status === 'confirmed') confirmAfterResponse(booking.id)
    if (booking.status !== 'pending' || !booking.expires_at || booking.expires_at <= new Date()) return privateJSON({ reference: booking.reference })
    const order = await paymentOrder(booking)
    return privateJSON({ reference: booking.reference, checkout: {
      order, key: process.env.RAZORPAY_KEY_ID, amount: Number(booking.amount_paise),
      name: booking.full_name, email: booking.email, phone: booking.phone,
    } })
  }
  if (operation === 'bookings' && action === 'access' && referencePattern.test(arg ?? '')) {
    await rateLimit(req, 'booking-access', 45, 300)
    const { token } = validate(z.object({ token: z.string().regex(tokenPattern) }), await json(req))
    const booking = await findBooking(arg, token)
    if (!booking) throw new HttpError(404, 'Booking not found.')
    await grantAccess(arg, token)
    return privateJSON({ authorised: true })
  }
  if (operation === 'contact') {
    await rateLimit(req, 'enquiries', 12, 300)
    const enquiry = validate(contactInput, await json(req))
    await db.query('insert into contact_enquiries(name,email,subject,message) values($1,$2,$3,$4)', [enquiry.name, enquiry.email, enquiry.subject, enquiry.message])
    return privateJSON({ received: true }, 201)
  }
  if (operation === 'check-in') {
    const user = await requireStaff(req.headers)
    await rateLimit(req, 'staff-' + user.id, 120)
    const data = validate(z.object({ token: z.string().trim().transform(value => value.replace(/^VJM1:/, '')).pipe(z.string().regex(tokenPattern)), event: z.number().int().positive() }), await json(req))
    return privateJSON(await checkIn(data.token, data.event, Number(user.id)))
  }
  throw new HttpError(404, 'This endpoint does not exist.')
})
