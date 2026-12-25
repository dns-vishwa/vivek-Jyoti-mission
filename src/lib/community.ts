import { z } from 'zod'
import { volunteerInterests } from '@/cms/phase-two'
import { db } from './db'
import { HttpError } from './http'

const name = z.string().trim().min(2).max(120)
const email = z.email().max(254).transform(value => value.toLowerCase())
const phone = z.string().trim().regex(/^\+?[\d ()-]{7,20}$/).refine(value => value.replace(/\D/g, '').length >= 7)
const website = z.literal('').optional()
export const partnershipInput = z.object({
  organisation: name, contact: name, email, phone, category: z.number().int().positive().nullable(),
  district: z.string().trim().max(120), message: z.string().trim().min(10).max(3000), website,
})
export const volunteerInput = z.object({
  name, email, phone: z.union([phone, z.literal('')]), interests: z.array(z.enum(volunteerInterests)).min(1).max(volunteerInterests.length),
  message: z.string().trim().max(1800), website,
})

export async function savePartnership(data: z.infer<typeof partnershipInput>) {
  const { rows: [item] } = await db.query<{ id: number }>(`
    insert into partnership_enquiries(organisation,contact,email,phone,category_id,district,message)
    select $1,$2,$3,$4,$5,$6,$7 where $5::integer is null or exists(
      select 1 from sponsorship_categories where id=$5 and enquiries_open=true
    ) returning id`, [data.organisation, data.contact, data.email, data.phone, data.category, data.district, data.message])
  if (!item) throw new HttpError(400, 'Select an available partnership category.')
  return item.id
}
export async function saveVolunteer(data: z.infer<typeof volunteerInput>) {
  await db.query('insert into volunteer_applications(name,email,phone,interests,message) values($1,$2,$3,$4,$5)', [
    data.name, data.email, data.phone, JSON.stringify([...new Set(data.interests)]), data.message,
  ])
}
