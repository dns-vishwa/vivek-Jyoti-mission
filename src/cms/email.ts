import type { EmailAdapter } from 'payload'
import { Resend } from 'resend'
import { APIError } from 'payload'

export const cmsEmail: EmailAdapter = () => {
  const sender = process.env.BOOKING_FROM_EMAIL || ''
  const key = process.env.RESEND_API_KEY
  return {
    name: 'resend',
    defaultFromAddress: sender,
    defaultFromName: 'Vivek Jyoti Mission',
    async sendEmail(message) {
      if (!key || !sender) throw new APIError('Email delivery is unavailable.', 503)
      const values = Array.isArray(message.to) ? message.to : [message.to]
      const to = values.flatMap(value => typeof value === 'string' ? [value] : value?.address ? [value.address] : [])
      const content = typeof message.html === 'string' ? { html: message.html } : { text: typeof message.text === 'string' ? message.text : '' }
      const response = await new Resend(key).emails.send({ from: sender, to, subject: message.subject || 'Vivek Jyoti Mission', ...content })
      if (response.error) throw new APIError('Email delivery is unavailable.', 503)
      return response.data
    },
  }
}
