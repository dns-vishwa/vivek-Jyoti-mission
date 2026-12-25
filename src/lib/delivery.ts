import { readFile } from 'node:fs/promises'
import path from 'node:path'
import PDFDocument from 'pdfkit'
import QRCode from 'qrcode'
import { Resend } from 'resend'
import { findTickets, type Booking } from './bookings'
import { db } from './db'
import { eventDate, eventTime, money } from './domain'

export async function ticketPDF(booking: Booking) {
  const tickets = await findTickets(booking.id)
  const qrImages = await Promise.all(tickets.map(ticket => QRCode.toBuffer('VJM1:' + ticket.qr_token, { width: 208, margin: 3 })))
  const bengaliFont = await readFile(path.join(process.cwd(), 'node_modules/@fontsource/noto-serif-bengali/files/noto-serif-bengali-bengali-400-normal.woff'))
  const pdf = new PDFDocument({ size: 'A5', margin: 40, autoFirstPage: false, info: { Title: 'Vivek Jyoti Mission e-ticket' } })
  const chunks: Buffer[] = []
  const output = new Promise<Buffer>((resolve, reject) => {
    pdf.on('data', chunk => chunks.push(chunk))
    pdf.once('end', () => resolve(Buffer.concat(chunks)))
    pdf.once('error', reject)
  })
  pdf.registerFont('Bengali', bengaliFont)
  const line = (value: string, size = 11) => {
    pdf.font(/[\u0980-\u09ff]/.test(value) ? 'Bengali' : 'Helvetica').fontSize(size).text(value, { lineGap: 3 })
  }
  tickets.forEach((ticket, index) => {
    pdf.addPage()
    pdf.fillColor('#9a4427')
    line('VIVEK JYOTI MISSION PUBLIC CHARITABLE TRUST', 10)
    pdf.moveDown().fillColor('#441d20')
    line(booking.event_title, 22)
    pdf.moveDown()
    line(eventDate(booking.event_start) + ' at ' + eventTime(booking.event_start) + ' IST')
    line(booking.event_venue)
    pdf.moveDown()
    line('Attendee: ' + ticket.attendee_name)
    line('Category: ' + booking.category_name)
    line('Booking: ' + booking.reference)
    line('Ticket: ' + ticket.identifier)
    pdf.moveDown()
    pdf.image(qrImages[index], { width: 138 })
    pdf.moveDown()
    line('Present this code at the event entrance.', 10)
  })
  pdf.end()
  return output
}

export async function sendConfirmation(id: number) {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.BOOKING_FROM_EMAIL
  if (!apiKey || !from || !process.env.SITE_URL) return false
  const { rows: [booking] } = await db.query<Booking>(`
    update bookings set email_attempt_at=now() where id=$1 and status='confirmed' and email_sent_at is null
      and (email_attempt_at is null or email_attempt_at < now() - interval '5 minutes') returning *`, [id])
  if (!booking) return false
  const resend = new Resend(apiKey)
  const link = new URL('/booking/' + booking.reference, process.env.SITE_URL)
  link.hash = booking.access_token
  const result = await resend.emails.send({
    from, to: booking.email, subject: 'Your event tickets · ' + booking.reference,
    text: `Hello ${booking.full_name},\n\nYour booking for ${booking.event_title} is confirmed.\n\nDate: ${eventDate(booking.event_start)} at ${eventTime(booking.event_start)} IST\nVenue: ${booking.event_venue}\nCategory: ${booking.category_name}\nTickets: ${booking.quantity}\nTotal: ${Number(booking.amount_paise) ? money(Number(booking.amount_paise)) : 'Free'}\nReference: ${booking.reference}\n\nYour private booking link: ${link}\n\nYour e-tickets are attached.\n\nVivek Jyoti Mission Public Charitable Trust`,
    attachments: [{ filename: booking.reference + '.pdf', content: (await ticketPDF(booking)).toString('base64') }],
  }, { idempotencyKey: 'booking-confirmation/' + booking.reference })
  if (result.error) throw new Error('Confirmation email delivery failed')
  await db.query('update bookings set email_sent_at=now() where id=$1', [booking.id])
  return true
}
