import test from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { capturedWebhook, validWebhook } from '../src/lib/razorpay'
import { bookingInput } from '../src/lib/validation'

test('Razorpay verifies the raw request body before use', () => {
  const secret = 'unit-test-webhook-key'
  const valid = Buffer.from('{"event":"payment.captured"}')
  const signature = createHmac('sha256', secret).update(valid).digest('hex')
  assert.equal(validWebhook(valid, signature, secret), true)
  assert.equal(validWebhook(Buffer.from('{ "event": "payment.captured" }'), signature, secret), false)
  assert.equal(validWebhook(valid, signature, 'different-key'), false)
  assert.equal(validWebhook(valid, '__invalid__', secret), false)
})

test('only captured payment payloads fit the fulfillment input', () => {
  const entity = { id: 'pay_Test1', order_id: 'order_Test1', amount: 50000, currency: 'INR', status: 'captured', captured: true }
  assert.equal(capturedWebhook.safeParse({ event: 'payment.captured', payload: { payment: { entity } } }).success, true)
  assert.equal(capturedWebhook.safeParse({ event: 'payment.authorized', payload: { payment: { entity } } }).success, false)
  assert.equal(capturedWebhook.safeParse({ event: 'payment.captured', payload: { payment: { entity: { ...entity, captured: false } } } }).success, false)
})

test('registration bounds attendee counts and ignores submitted client pricing', () => {
  const data = { key: '16ef605f-9daa-486d-b86f-de5caf47eed7', eventId: 1, categoryId: 1, fullName: 'Test Attendee', email: 'TEST@example.com', phone: '+91 1234567890', attendees: ['Test Attendee'], answers: {}, amount: 1 }
  assert.equal(bookingInput.parse(data).email, 'test@example.com')
  assert.equal('amount' in bookingInput.parse(data), false)
  assert.equal(bookingInput.safeParse({ ...data, attendees: Array(13).fill('Test Attendee') }).success, false)
})
