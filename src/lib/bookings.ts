import { createHash, randomBytes } from 'node:crypto'
import type { PoolClient } from 'pg'
import type { z } from 'zod'
import { db, transaction } from './db'
import { registrationState } from './domain'
import { HttpError } from './http'
import type { bookingInput } from './validation'

type Input = z.infer<typeof bookingInput>
type Query = Pick<PoolClient, 'query'>
type EventRow = {
  id: number; title: string; venue: string; location: string; start_at: Date; end_at: Date; capacity: string
  registration_opens: Date | null; registration_closes: Date | null; lifecycle: 'auto' | 'upcoming' | 'ongoing' | 'completed' | 'cancelled'
  archived: boolean; demonstration: boolean; _status: string
}
type CategoryRow = { id: number; name: string; description: string; price_paise: string; capacity: string; max_per_booking: string; enabled: boolean }
export type Booking = {
  id: number; reference: string; event_id: number; category_id: number; full_name: string; email: string; phone: string
  quantity: string; amount_paise: string; status: 'pending' | 'confirmed' | 'expired' | 'needs-refund'
  expires_at: Date | null; order_id: string | null; request_fingerprint: string; access_token: string; event_title: string
  event_venue: string; event_start: Date; category_name: string; attendees: string[]; order_attempt_at: Date | null
}
export type Ticket = { identifier: string; attendee_name: string; qr_token: string }

const occupying = "(status = 'confirmed' or (status = 'pending' and expires_at > now()))"
const opaque = () => randomBytes(32).toString('base64url')
export const newReference = () => 'VJM-' + randomBytes(12).toString('hex').toUpperCase()

function publicEvent(event: EventRow) {
  return event._status === 'published' && (!event.demonstration || process.env.DEMO_CONTENT === 'true')
}

function open(event: EventRow, now = new Date()) {
  return registrationState({
    startAt: event.start_at, endAt: event.end_at, registrationOpens: event.registration_opens,
    registrationCloses: event.registration_closes, lifecycle: event.lifecycle, archived: event.archived, published: publicEvent(event),
  }, now)
}

async function inventory(query: Query, eventId: number, exclude = 0) {
  const { rows } = await query.query<{ category_id: number; quantity: string }>(
    `select category_id, sum(quantity) quantity from bookings where event_id=$1 and id<>$2 and ${occupying} group by category_id`, [eventId, exclude],
  )
  return { total: rows.reduce((sum, row) => sum + Number(row.quantity), 0), byCategory: new Map(rows.map(row => [row.category_id, Number(row.quantity)])) }
}

function remaining(event: EventRow, category: CategoryRow, usage: Awaited<ReturnType<typeof inventory>>) {
  return Math.max(0, Math.min(Number(event.capacity) - usage.total, Number(category.capacity) - (usage.byCategory.get(category.id) ?? 0)))
}

export async function availability(eventId: number) {
  const { rows: [event] } = await db.query<EventRow>("select * from events where id=$1 and _status='published'", [eventId])
  if (!event || !publicEvent(event)) return { state: 'closed', categories: [] }
  const [{ rows }, usage] = await Promise.all([
    db.query<CategoryRow>('select * from ticket_categories where event_id=$1 and enabled=true order by price_paise,id', [eventId]),
    inventory(db, eventId),
  ])
  const state = open(event)
  return {
    state,
    categories: rows.map(category => ({
      id: category.id, name: category.name, description: category.description, price: Number(category.price_paise),
      max: Number(category.max_per_booking), remaining: state === 'open' ? remaining(event, category, usage) : 0,
    })),
  }
}

async function issueTickets(client: PoolClient, booking: Booking) {
  for (const name of booking.attendees) {
    await client.query(
      'insert into tickets(identifier,booking_id,event_id,attendee_name,qr_token) values($1,$2,$3,$4,$5)',
      ['VJT-' + randomBytes(12).toString('hex').toUpperCase(), booking.id, booking.event_id, name, opaque()],
    )
  }
}

export async function reserve(input: Input) {
  const requestFingerprint = createHash('sha256').update(JSON.stringify({ ...input, answers: Object.fromEntries(Object.entries(input.answers).sort(([a], [b]) => a.localeCompare(b))) })).digest('hex')
  return transaction(async client => {
    await client.query('select pg_advisory_xact_lock(hashtextextended($1, 7311))', [input.key])
    const { rows: [existing] } = await client.query<Booking>('select * from bookings where request_key=$1', [input.key])
    if (existing) {
      if (existing.request_fingerprint !== requestFingerprint) throw new HttpError(409, 'Start a new booking to change the submitted details.')
      return existing
    }
    const { rows: [event] } = await client.query<EventRow>('select * from events where id=$1 for update', [input.eventId])
    const now = new Date()
    if (!event || open(event, now) !== 'open') throw new HttpError(409, 'Registration is closed.')
    const { rows: [category] } = await client.query<CategoryRow>('select * from ticket_categories where id=$1 and event_id=$2 for update', [input.categoryId, event.id])
    if (!category?.enabled) throw new HttpError(409, 'This ticket category is unavailable.')
    const quantity = input.attendees.length
    if (quantity > Number(category.max_per_booking)) throw new HttpError(400, 'Select fewer tickets for this category.')
    if (quantity > remaining(event, category, await inventory(client, event.id))) throw new HttpError(409, 'There are too few tickets left for this booking.')
    const { rows: questions } = await client.query<{ key: string; required: boolean }>('select key, required from events_questions where _parent_id=$1', [event.id])
    const answers = Object.fromEntries(questions.map(question => {
      const answer = input.answers[question.key] ?? ''
      if (question.required && !answer) throw new HttpError(400, 'Complete all required event questions.')
      return [question.key, answer]
    }))
    const amount = Number(category.price_paise) * quantity
    if (amount && (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET || !process.env.RAZORPAY_WEBHOOK_SECRET)) throw new HttpError(503, 'Paid registration is temporarily unavailable.')
    const expires = amount ? new Date(Math.min(now.getTime() + 15 * 60000, event.end_at.getTime(), event.registration_closes?.getTime() ?? Infinity)) : null
    const { rows: [booking] } = await client.query<Booking>(`
      insert into bookings(reference,event_id,category_id,full_name,email,phone,quantity,amount_paise,status,expires_at,
        request_key,request_fingerprint,access_token,event_title,event_venue,event_start,category_name,attendees,answers)
      values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19) returning *`,
    [newReference(), event.id, category.id, input.fullName, input.email, input.phone, quantity, amount, amount ? 'pending' : 'confirmed',
      expires, input.key, requestFingerprint, opaque(), event.title, `${event.venue}, ${event.location}`, event.start_at, category.name, JSON.stringify(input.attendees), JSON.stringify(answers)])
    if (!amount) await issueTickets(client, booking)
    return booking
  })
}

type CapturedPayment = { id: string; order_id: string; amount: number; currency: string; status: string; captured: boolean }

export async function recordCapture(payment: CapturedPayment) {
  return transaction(async client => {
    const { rows: [target] } = await client.query<Booking>('select * from bookings where order_id=$1', [payment.order_id])
    if (!target) return null
    const { rows: [event] } = await client.query<EventRow>('select * from events where id=$1 for update', [target.event_id])
    const { rows: [category] } = await client.query<CategoryRow>('select * from ticket_categories where id=$1 for update', [target.category_id])
    const { rows: [booking] } = await client.query<Booking>('select * from bookings where id=$1 for update', [target.id])
    if (!event || !category || !booking) throw new Error('Booking relationships are incomplete')
    const { rows: [seen] } = await client.query<{ booking_id: number }>('select booking_id from payments where provider_payment_id=$1', [payment.id])
    if (seen) return seen.booking_id === booking.id ? booking : null

    const now = new Date()
    const currentHold = booking.status === 'pending' && !!booking.expires_at && booking.expires_at > now
    const bookableEvent = publicEvent(event) && !event.archived && !['cancelled', 'completed'].includes(event.lifecycle) && event.end_at > now
    const canAllocate = bookableEvent && (currentHold || (category.enabled && open(event, now) === 'open' &&
      remaining(event, category, await inventory(client, event.id, booking.id)) >= Number(booking.quantity)))
    const canConfirm = ['pending', 'expired'].includes(booking.status) && canAllocate &&
      payment.status === 'captured' && payment.captured && payment.currency === 'INR' && payment.amount === Number(booking.amount_paise)
    const inserted = await client.query(`
      insert into payments(provider_payment_id,provider_order_id,booking_id,amount_paise,status,captured_at)
      values($1,$2,$3,$4,$5,now()) on conflict(provider_payment_id) do nothing`,
    [payment.id, payment.order_id, booking.id, payment.amount, canConfirm ? 'captured' : 'needs-refund'])
    if (!inserted.rowCount) return booking
    if (booking.status === 'confirmed') return booking
    const { rows: [updated] } = await client.query<Booking>(
      'update bookings set status=$2,updated_at=now() where id=$1 returning *', [booking.id, canConfirm ? 'confirmed' : 'needs-refund'],
    )
    if (canConfirm) await issueTickets(client, updated)
    return updated
  })
}

export async function findBooking(reference: string, token: string) {
  const { rows: [booking] } = await db.query<Booking>('select * from bookings where reference=$1 and access_token=$2', [reference, token])
  return booking
}

export async function findTickets(bookingId: number) {
  const { rows } = await db.query<Ticket>('select identifier,attendee_name,qr_token from tickets where booking_id=$1 order by id', [bookingId])
  return rows
}

export async function checkIn(token: string, eventId: number, userId: number) {
  const { rows: [ticket] } = await db.query<{ identifier: string; attendee_name: string; checked_in_at: Date }>(`
    update tickets set checked_in_at=now(), checked_in_by_id=$3, updated_at=now()
    where qr_token=$1 and event_id=$2 and checked_in_at is null
      and exists(select 1 from events where events.id=tickets.event_id and _status='published' and lifecycle<>'cancelled')
    returning identifier, attendee_name, checked_in_at`, [token, eventId, userId])
  if (ticket) return ticket
  const { rowCount } = await db.query('select 1 from tickets where qr_token=$1 and event_id=$2 and checked_in_at is not null', [token, eventId])
  throw new HttpError(rowCount ? 409 : 404, rowCount ? 'This ticket has already been checked in.' : 'No eligible ticket was found for this event.')
}
