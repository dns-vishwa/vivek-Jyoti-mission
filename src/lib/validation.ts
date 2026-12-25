import { z } from 'zod'
import { HttpError } from './http'
const name = z.string().trim().min(2).max(120)
const email = z.email().max(254).transform(input => input.toLowerCase())
export const bookingInput = z.object({
  key: z.uuid(),
  eventId: z.number().int().positive(),
  categoryId: z.number().int().positive(),
  fullName: name, email,
  phone: z.string().trim().regex(/^\+?[\d ()-]{7,20}$/).refine(value => value.replace(/\D/g, '').length >= 7),
  attendees: z.array(name).min(1).max(12),
  answers: z.record(z.string().regex(/^[a-z][a-z0-9_]{0,31}$/), z.string().trim().max(500)).refine(values => Object.keys(values).length <= 8),
})
export const contactInput = z.object({
  name, email, subject: z.string().trim().min(3).max(160), message: z.string().trim().min(10).max(3000),
  website: z.literal('').optional(),
})
export const tokenPattern = /^[A-Za-z0-9_-]{43}$/
export const referencePattern = /^VJM-[A-F0-9]{24}$/
export function validate<T>(schema: z.ZodType<T>, data: unknown) {
  const parsed = schema.safeParse(data)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    const field = issue.path[0]
    throw new HttpError(400, field ? `Check the ${String(field).replace(/([A-Z])/g, ' $1').toLowerCase()} field.` : 'Check the information entered.')
  }
  return parsed.data
}
