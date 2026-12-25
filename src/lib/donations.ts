import { createHash, randomBytes } from 'node:crypto'
import { z } from 'zod'
import { db, transaction } from './db'
import { HttpError } from './http'
import { createRazorpayOrder } from './razorpay'
import { cms, dbAvailable } from './content'

export const donationReference = /^VJD-[A-F0-9]{24}$/
export const donationInput = z.object({
  key: z.uuid(), name: z.string().trim().min(2).max(120), email: z.email().max(254).transform(value => value.toLowerCase()),
  phone: z.string().trim().regex(/^(?:\+?[\d ()-]{7,20})?$/), purpose: z.string().trim().max(220),
  rupees: z.number().int().min(1).max(1000000), anonymous: z.boolean(), website: z.literal('').optional(),
})
type Input = z.infer<typeof donationInput>
export type Donation = {
  id: number; reference: string; name: string; email: string; phone: string; purpose: string;
  amount_paise: string; order_id: string | null; order_attempt_at: Date | null; access_token: string;
  status: 'pending' | 'confirmed' | 'needs-review'; request_fingerprint: string; payment_id: string | null; captured_at: Date | null;
}

export async function donationOptions() {
  if (!(await dbAvailable())) return { online: false, presets: [500, 1000, 2500, 5000], bank: null, upi: null }
  try {
    const settings = await (await cms()).findGlobal({ slug: 'donation-settings', overrideAccess: true, depth: 0 })
    const online = settings.onlineApproved && process.env.DONATIONS_ONLINE_ENABLED === 'true' &&
      !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET && process.env.RAZORPAY_WEBHOOK_SECRET)
    const bank = settings.bankVerified && settings.accountName && settings.accountNumber && settings.accountType && settings.ifsc && settings.branch && settings.branchAddress ?
      { name: settings.accountName, number: settings.accountNumber, type: settings.accountType, ifsc: settings.ifsc, branch: settings.branch, address: settings.branchAddress } : null
    const upi = settings.upiVerified && settings.upiId && settings.upiPayee ? { id: settings.upiId, payee: settings.upiPayee } : null
    const presets = settings.presetAmounts?.length ? settings.presetAmounts.map(item => item.rupees) : [500, 1000, 2500, 5000]
    return { online, bank, upi, presets }
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error
    return { online: false, presets: [500, 1000, 2500, 5000], bank: null, upi: null }
  }
}

export async function beginDonation(input: Input) {
  const fingerprint = createHash('sha256').update(JSON.stringify(input)).digest('hex')
  const donation = await transaction(async client => {
    await client.query('select pg_advisory_xact_lock(hashtextextended($1, 7312))', [input.key])
    const { rows: [existing] } = await client.query<Donation>('select * from donations where request_key=$1', [input.key])
    if (existing) {
      if (existing.request_fingerprint !== fingerprint) throw new HttpError(409, 'Start a new donation to change its details.')
      return existing
    }
    const reference = 'VJD-' + randomBytes(12).toString('hex').toUpperCase()
    const { rows: [inserted] } = await client.query<Donation>(`
      insert into donations(reference,name,email,phone,purpose,anonymous,amount_paise,request_key,request_fingerprint,access_token)
      values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning *`,
      [reference, input.name, input.email, input.phone, input.purpose, input.anonymous, input.rupees * 100, input.key, fingerprint, randomBytes(32).toString('base64url')])
    return inserted
  })
  if (donation.order_id || donation.status !== 'pending') return donation
  const claim = await db.query(`update donations set order_attempt_at=now()
    where id=$1 and status='pending' and order_id is null and (order_attempt_at is null or order_attempt_at < now()-interval '25 seconds')`, [donation.id])
  if (!claim.rowCount) throw new HttpError(409, 'Checkout is being prepared. Try again shortly.')
  const order = await createRazorpayOrder(donation.reference, Number(donation.amount_paise), Boolean(donation.order_attempt_at))
  const { rows: [saved] } = await db.query<Donation>('update donations set order_id=$2,updated_at=now() where id=$1 returning *', [donation.id, order.id])
  return saved
}
export async function findDonation(reference: string, token: string) {
  return (await db.query<Donation>('select * from donations where reference=$1 and access_token=$2', [reference, token])).rows[0]
}

export async function recordDonationCapture(payment: { order_id: string; id: string; amount: number; currency: string; status: string; captured: boolean }) {
  if (!payment.captured || payment.status !== 'captured') return undefined
  return transaction(async client => {
    const { rows: [donation] } = await client.query<Donation>('select * from donations where order_id=$1 for update', [payment.order_id])
    if (!donation) return undefined
    if (donation.payment_id === payment.id) return donation
    if (donation.payment_id) throw new HttpError(409, 'Donation order needs payment reconciliation.')
    const confirmed = payment.currency === 'INR' && payment.amount === Number(donation.amount_paise)
    return (await client.query<Donation>(`update donations set payment_id=$2,status=$3,captured_at=now(),
      captured_amount_paise=$4,captured_currency=$5,updated_at=now() where id=$1 returning *`,
      [donation.id, payment.id, confirmed ? 'confirmed' : 'needs-review', payment.amount, payment.currency])).rows[0]
  })
}
