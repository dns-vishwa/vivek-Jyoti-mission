import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { getPayload } from 'payload'
import config from '../../src/payload.config'
import { db } from '../../src/lib/db'
import { beginDonation, findDonation, recordDonationCapture, donationInput } from '../../src/lib/donations'
import { donationPDF } from '../../src/lib/phase-two-delivery'
import { savePartnership, saveVolunteer } from '../../src/lib/community'

const email = randomUUID() + '@example.invalid'
after(async () => {
  try {
    await db.query('delete from donations where email=$1', [email])
    await db.query('delete from partnership_enquiries where email=$1', [email])
    await db.query('delete from volunteer_applications where email=$1', [email])
  } finally { await db.end() }
})

test('donations use separate orders and acknowledge only matching captured payments', async () => {
  const old = globalThis.fetch
  const key = randomUUID()
  const orderId = 'order_' + key.replaceAll('-', '')
  const paymentId = 'pay_' + key.replaceAll('-', '')
  process.env.RAZORPAY_KEY_ID = 'rzp_test_phase_two'
  process.env.RAZORPAY_KEY_SECRET = 'test-only-key'
  let orders = 0
  globalThis.fetch = async (_url, options) => {
    orders++
    const body = JSON.parse(String(options?.body))
    assert.equal(body.amount, 25000)
    return Response.json({ id: orderId, ...body })
  }
  try {
    const input = donationInput.parse({ key, email, name: 'Fixture Donor', phone: '', purpose: 'Literacy', rupees: 250, anonymous: true })
    const first = await beginDonation(input)
    const second = await beginDonation(input)
    assert.equal(first.reference, second.reference)
    assert.equal(orders, 1)
    assert.equal(first.status, 'pending')
    assert.equal(await findDonation(first.reference, 'bad-token'), undefined)
    const payment = { id: paymentId, order_id: orderId, amount: 25000, currency: 'INR', status: 'captured', captured: true }
    assert.equal(await recordDonationCapture({ ...payment, captured: false }), undefined)
    const result = await Promise.all([recordDonationCapture(payment), recordDonationCapture(payment)])
    assert.equal(result[0]?.status, 'confirmed')
    assert.equal(result[1]?.payment_id, paymentId)
    assert.ok((await donationPDF(result[0]!)).subarray(0, 5).equals(Buffer.from('%PDF-')))
  } finally { globalThis.fetch = old }
})

test('unmatched captured amount stays in review', async () => {
  const orderId = 'order_' + randomUUID().replaceAll('-', '')
  const paymentId = 'pay_' + randomUUID().replaceAll('-', '')
  await db.query(`insert into donations(reference,name,email,amount_paise,request_key,request_fingerprint,access_token,order_id)
    values($1,'Fixture',$2,25000,$3,'fixture','fixture',$4)`, ['VJD-' + randomUUID().replaceAll('-', '').slice(0, 24).toUpperCase(), email, randomUUID(), orderId])
  assert.equal((await recordDonationCapture({ id: paymentId, order_id: orderId, amount: 1, currency: 'INR', status: 'captured', captured: true }))?.status, 'needs-review')
})

test('public community submissions persist, and private records have server-side protection', async () => {
  const id = await savePartnership({ organisation: 'Fixture organisation', contact: 'Test Contact', email, phone: '+91 9000000000', category: null,
    district: 'Nadia', message: 'Local integration fixture.' })
  await saveVolunteer({ name: 'Test Volunteer', email, phone: '', interests: ['Education and literacy'], message: '' })
  const payload = await getPayload({ config })
  try {
    await assert.rejects(payload.findByID({ collection: 'partnership-enquiries', id, overrideAccess: false }), /not allowed|forbidden|not found/i)
    await assert.rejects(payload.findGlobal({ slug: 'donation-settings', overrideAccess: false }), /not allowed|forbidden/i)
    const row = await db.query('select interests from volunteer_applications where email=$1', [email])
    assert.deepEqual(row.rows[0].interests, ['Education and literacy'])
  } finally {
    await payload.destroy()
    await payload.db.pool.end()
  }
})
