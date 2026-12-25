import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, test } from 'node:test'
import { checkIn, findBooking, findTickets, recordCapture, reserve } from '../../src/lib/bookings'
import { db } from '../../src/lib/db'
import { ticketPDF } from '../../src/lib/delivery'
import { rateLimit } from '../../src/lib/http'
import { paymentOrder } from '../../src/lib/razorpay'

const scope = randomUUID()
const ids: number[] = []
let staffId: number

before(async () => {
  assert.ok(process.env.DATABASE_URL, 'Use a migrated test database.')
  process.env.RAZORPAY_KEY_ID = 'rzp_test_integration'
  process.env.RAZORPAY_KEY_SECRET = 'integration-only'
  process.env.RAZORPAY_WEBHOOK_SECRET = 'integration-only'
  const { rows: [user] } = await db.query("insert into users(email,role) values($1,'check-in') returning id", [scope + '@example.invalid'])
  staffId = user.id
})

after(async () => {
  try {
    await db.query('delete from payments where booking_id in (select id from bookings where event_id=any($1))', [ids])
    await db.query('delete from tickets where event_id=any($1)', [ids])
    await db.query('delete from bookings where event_id=any($1)', [ids])
    await db.query('delete from ticket_categories where event_id=any($1)', [ids])
    await db.query('delete from events where id=any($1)', [ids])
    if (staffId) await db.query('delete from users where id=$1', [staffId])
  } finally { await db.end() }
})

async function fixture(capacity: number, price = 0) {
  const { rows: [event] } = await db.query(`
    insert into events(title,slug,start_at,end_at,venue,location,capacity,_status)
    values('Integration event',$1,now()+interval '1 day',now()+interval '2 days','Fixture venue','West Bengal',$2,'published')
    returning id`, [randomUUID(), capacity])
  ids.push(event.id)
  const { rows: [category] } = await db.query(`
    insert into ticket_categories(name,event_id,price_paise,capacity,max_per_booking)
    values('General',$1,$2,$3,12) returning id`, [event.id, price, capacity])
  return {
    key: randomUUID(), eventId: Number(event.id), categoryId: Number(category.id),
    fullName: 'Test Attendee', email: 'test@example.invalid', phone: '+91 9000000000',
    attendees: ['Test Attendee'], answers: {},
  }
}

test('simultaneous booking attempts cannot oversell and retries issue one ticket per attendee', async () => {
  const input = await fixture(2)
  input.attendees.push('Second Attendee')
  const parallel = await Promise.allSettled([reserve(input), reserve({ ...input, key: randomUUID() })])
  assert.equal(parallel.filter(result => result.status === 'fulfilled').length, 1)
  assert.equal(parallel.filter(result => result.status === 'rejected').length, 1)
  const winner = parallel.find(result => result.status === 'fulfilled')!
  assert.equal(winner.value.status, 'confirmed')
  const stored = await findBooking(winner.value.reference, winner.value.access_token)
  assert.ok(stored)
  assert.equal(await findBooking(winner.value.reference, 'incorrect'), undefined)
  const { rows: [row] } = await db.query('select request_key from bookings where id=$1', [stored.id])
  assert.equal((await reserve({ ...input, key: row.request_key })).id, stored.id)
  await assert.rejects(reserve({ ...input, key: row.request_key, fullName: 'Different name' }), /new booking/)
  const tickets = await findTickets(stored.id)
  assert.equal(tickets.length, 2)
  assert.notEqual(tickets[0].qr_token, tickets[1].qr_token)
  assert.ok((await ticketPDF(stored)).subarray(0, 5).equals(Buffer.from('%PDF-')))
  const scans = await Promise.allSettled(Array.from({ length: 2 }, () => checkIn(tickets[0].qr_token, input.eventId, staffId)))
  assert.equal(scans.filter(result => result.status === 'fulfilled').length, 1)
  assert.equal(scans.filter(result => result.status === 'rejected').length, 1)
})

test('paid booking remains pending until a matching capture and webhook retries are idempotent', async () => {
  const input = await fixture(3, 75000)
  const hold = await reserve(input)
  assert.equal(hold.status, 'pending')
  assert.equal((await findTickets(hold.id)).length, 0)
  const suffix = hold.reference.slice(4)
  const order = 'order_' + suffix
  const original = globalThis.fetch
  globalThis.fetch = async (url, options) => {
    assert.equal(String(url), 'https://api.razorpay.com/v1/orders')
    const data = JSON.parse(String(options?.body))
    assert.deepEqual(data, { amount: 75000, currency: 'INR', receipt: hold.reference, partial_payment: false })
    return Response.json({ id: order, ...data })
  }
  try { assert.equal(await paymentOrder(hold), order) }
  finally { globalThis.fetch = original }
  const capture = { id: 'pay_' + suffix, order_id: order, captured: true, status: 'captured', currency: 'INR', amount: 75000 }
  const results = await Promise.all([recordCapture(capture), recordCapture(capture)])
  assert.deepEqual(results.map(item => item?.status), ['confirmed', 'confirmed'])
  assert.equal((await findTickets(hold.id)).length, 1)
  const { rows: [audit] } = await db.query('select count(*) as n from payments where booking_id=$1', [hold.id])
  assert.equal(Number(audit.n), 1)
})

test('expired holds release capacity, with late or mismatched captures recorded for review', async () => {
  const input = await fixture(1, 20000)
  const hold = await reserve(input)
  const suffix = hold.reference.slice(4)
  const order = 'order_' + suffix
  await db.query("update bookings set order_id=$1, expires_at=now()-interval '1 minute' where id=$2", [order, hold.id])
  await db.query('update ticket_categories set price_paise=0 where id=$1', [input.categoryId])
  assert.equal((await reserve({ ...input, key: randomUUID() })).status, 'confirmed')
  assert.equal((await recordCapture({ id: 'pay_' + suffix, order_id: order, amount: 20000, currency: 'INR', status: 'captured', captured: true }))?.status, 'needs-refund')
  assert.equal((await findTickets(hold.id)).length, 0)
  const mismatch = await reserve(await fixture(2, 50000))
  const order2 = 'order_' + mismatch.reference.slice(4)
  await db.query('update bookings set order_id=$1 where id=$2', [order2, mismatch.id])
  assert.equal((await recordCapture({ id: 'pay_' + mismatch.reference.slice(4), order_id: order2, amount: 1, currency: 'INR', status: 'captured', captured: true }))?.status, 'needs-refund')
})

test('distributed rate limiter enforces a shared request bucket', async () => {
  const request = new Request('https://example.invalid')
  const scope = randomUUID()
  await rateLimit(request, scope, 1)
  await assert.rejects(rateLimit(request, scope, 1), /Too many requests/)
})
