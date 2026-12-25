import PDFDocument from 'pdfkit'
import { Resend } from 'resend'
import { db } from './db'
import type { Donation } from './donations'
import { eventDate, money } from './domain'

export function donationPDF(donation: Donation) {
  const pdf = new PDFDocument({ size: 'A5', margin: 42, info: { Title: 'Donation payment acknowledgement' } })
  const chunks: Buffer[] = []
  const result = new Promise<Buffer>((resolve, reject) => {
    pdf.on('data', chunk => chunks.push(chunk))
    pdf.once('end', () => resolve(Buffer.concat(chunks)))
    pdf.once('error', reject)
  })
  pdf.fillColor('#702d2a').fontSize(11).text('VIVEK JYOTI MISSION PUBLIC CHARITABLE TRUST')
  pdf.moveDown().fontSize(21).text('Donation payment acknowledgement').moveDown()
  pdf.fillColor('#30231c').fontSize(12)
  pdf.text('Reference: ' + donation.reference)
  pdf.text('Amount received: INR ' + (Number(donation.amount_paise) / 100).toFixed(2))
  if (donation.captured_at) pdf.text('Confirmed on: ' + eventDate(donation.captured_at))
  pdf.text('Payment reference: ' + (donation.payment_id || ''))
  pdf.moveDown().text('Thank you for supporting education, empowerment and service.')
  pdf.moveDown().fontSize(10).text('This document acknowledges the payment received.')
  pdf.end()
  return result
}

function delivery() {
  return process.env.RESEND_API_KEY && process.env.BOOKING_FROM_EMAIL ?
    { resend: new Resend(process.env.RESEND_API_KEY), from: process.env.BOOKING_FROM_EMAIL } : null
}

export async function sendDonationAcknowledgement(id: number) {
  const mail = delivery()
  if (!mail || !process.env.SITE_URL) return false
  const { rows: [donation] } = await db.query<Donation>(`update donations set email_attempt_at=now()
    where id=$1 and status='confirmed' and email_sent_at is null
    and (email_attempt_at is null or email_attempt_at<now()-interval '5 minutes') returning *`, [id])
  if (!donation) return false
  const link = new URL('/donate/' + donation.reference, process.env.SITE_URL)
  link.hash = donation.access_token
  const result = await mail.resend.emails.send({
    from: mail.from, to: donation.email, subject: 'Donation payment acknowledgement · ' + donation.reference,
    text: `Dear ${donation.name},\n\nThank you for your contribution of ${money(Number(donation.amount_paise))}.\nYour reference is ${donation.reference}.\n\nPrivate acknowledgement link: ${link}\n\nVivek Jyoti Mission Public Charitable Trust`,
    attachments: [{ filename: donation.reference + '.pdf', content: (await donationPDF(donation)).toString('base64') }],
  }, { idempotencyKey: 'donation-acknowledgement/' + donation.reference })
  if (result.error) throw new Error('Donation acknowledgement delivery failed.')
  await db.query('update donations set email_sent_at=now() where id=$1', [id])
  return true
}

export async function sendPartnershipAlert(id: number) {
  const mail = delivery()
  if (!mail || !process.env.PARTNERSHIP_NOTIFY_EMAIL || !process.env.SITE_URL) return false
  const claim = await db.query(`update partnership_enquiries set notification_attempt_at=now()
    where id=$1 and notified_at is null and (notification_attempt_at is null or notification_attempt_at<now()-interval '5 minutes') returning id`, [id])
  if (!claim.rowCount) return false
  const url = new URL('/admin/collections/partnership-enquiries/' + id, process.env.SITE_URL)
  const result = await mail.resend.emails.send({ from: mail.from, to: process.env.PARTNERSHIP_NOTIFY_EMAIL,
    subject: 'New Vivek Jyoti Mission partnership enquiry',
    text: 'A partnership enquiry is ready to review in Payload.\n\n' + url,
  }, { idempotencyKey: 'partnership-alert/' + id })
  if (result.error) throw new Error('Partnership notification failed.')
  await db.query('update partnership_enquiries set notified_at=now() where id=$1', [id])
  return true
}
