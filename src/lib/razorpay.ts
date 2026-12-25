import { createHmac } from 'node:crypto'
import { z } from 'zod'
import type { Booking } from './bookings'
import { db } from './db'
import { HttpError, secureEqual } from './http'

const orderSchema = z.object({ id: z.string().regex(/^order_[A-Za-z0-9]+$/), amount: z.number(), currency: z.string(), receipt: z.string() })
export const capturedWebhook = z.object({
  event: z.literal('payment.captured'),
  payload: z.object({ payment: z.object({ entity: z.object({
    id: z.string().regex(/^pay_[A-Za-z0-9]+$/), order_id: z.string().regex(/^order_[A-Za-z0-9]+$/),
    amount: z.number().int().positive().max(1200000000), currency: z.string().length(3),
    status: z.literal('captured'), captured: z.literal(true),
  }) }) }),
})

export function validWebhook(raw: Buffer, signature: string, secret: string) {
  if (!/^[a-f0-9]{64}$/i.test(signature) || !secret) return false
  return secureEqual(createHmac('sha256', secret).update(raw).digest('hex'), signature.toLowerCase())
}

async function provider(path: string, data?: unknown) {
  const { RAZORPAY_KEY_ID: id, RAZORPAY_KEY_SECRET: secret } = process.env
  if (!id || !secret) throw new HttpError(503, 'Paid registration is temporarily unavailable.')
  const result = await fetch('https://api.razorpay.com/v1/' + path, {
    method: data ? 'POST' : 'GET', cache: 'no-store', signal: AbortSignal.timeout(8000),
    headers: { Authorization: 'Basic ' + Buffer.from(id + ':' + secret).toString('base64'), 'Content-Type': 'application/json' },
    body: data ? JSON.stringify(data) : undefined,
  })
  if (!result.ok) throw new HttpError(502, 'The payment service is temporarily unavailable. Retry this booking.')
  return result.json() as Promise<unknown>
}

export async function paymentOrder(booking: Booking) {
  if (booking.order_id) return booking.order_id
  const { rows: [claim] } = await db.query<Booking>(`
    update bookings set order_attempt_at=now() where id=$1 and order_id is null and status='pending' and expires_at>now()
      and (order_attempt_at is null or order_attempt_at < now() - interval '25 seconds') returning *`, [booking.id])
  if (!claim) {
    const { rows: [existing] } = await db.query<Booking>('select * from bookings where id=$1', [booking.id])
    if (existing.order_id) return existing.order_id
    throw new HttpError(409, 'Checkout is being prepared or the hold has expired. Retry shortly.')
  }
  const amount = Number(booking.amount_paise)
  const order = await createRazorpayOrder(booking.reference, amount, Boolean(booking.order_attempt_at))
  const { rows: [saved] } = await db.query<Booking>(`
    update bookings set order_id=coalesce(order_id,$2),updated_at=now() where id=$1 returning *`, [booking.id, order.id])
  return saved.order_id!
}

export async function createRazorpayOrder(reference: string, amount: number, retry: boolean) {
  const previous = retry ? await provider('orders?count=10&receipt=' + encodeURIComponent(reference)) : { items: [] }
  const { items } = z.object({ items: z.array(orderSchema) }).parse(previous)
  const order = items.find(item => item.receipt === reference) ??
    orderSchema.parse(await provider('orders', { amount, currency: 'INR', receipt: reference, partial_payment: false }))
  if (order.amount !== amount || order.currency !== 'INR' || order.receipt !== reference) throw new HttpError(502, 'The payment order could not be verified.')
  return order
}
