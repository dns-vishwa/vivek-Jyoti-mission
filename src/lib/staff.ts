import { getPayload } from 'payload'
import config from '@payload-config'
import { staff } from '@/cms/access'
import { HttpError } from './http'

export async function requireStaff(headers: Headers, management = false) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers })
  if (!user) throw new HttpError(401, 'Sign in to the administrative dashboard.')
  if (!staff(user.role) || (management && user.role === 'check-in')) throw new HttpError(403, 'This action requires a staff role with access.')
  return user
}
