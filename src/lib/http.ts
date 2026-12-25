import { createHash, timingSafeEqual } from 'node:crypto'
import { db } from './db'

export class HttpError extends Error {
  constructor(public readonly status: number, message: string) { super(message) }
}

export function route(handler: () => Promise<Response>) {
  return handler().catch(error => {
    if (error instanceof HttpError) return Response.json({ error: error.message }, { status: error.status, headers: { 'Cache-Control': 'no-store' } })
    console.error('Request failed', error instanceof Error ? error.name : typeof error)
    return Response.json({ error: 'The service is temporarily unavailable. Please retry.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  })
}

export async function rawBody(req: Request, maxBytes = 20000) {
  const reader = req.body?.getReader()
  if (!reader) throw new HttpError(400, 'Request body required.')
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > maxBytes) {
      await reader.cancel()
      throw new HttpError(413, 'Request too large.')
    }
    chunks.push(value)
  }
  return Buffer.concat(chunks)
}

export function parseJSON(raw: Buffer) {
  try { return JSON.parse(raw.toString('utf8')) as unknown }
  catch { throw new HttpError(400, 'Invalid JSON.') }
}

export async function json(req: Request) {
  if (req.headers.get('content-type')?.split(';')[0] !== 'application/json') throw new HttpError(415, 'Expected JSON.')
  return parseJSON(await rawBody(req))
}

export function sameOrigin(req: Request) {
  const origin = req.headers.get('origin')
  const site = process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : new URL(req.url).origin
  if (origin !== site) throw new HttpError(403, 'Request origin could not be verified.')
}

export function secureEqual(a: string, b: string) {
  const first = Buffer.from(a)
  const second = Buffer.from(b)
  return first.length === second.length && timingSafeEqual(first, second)
}

export async function rateLimit(req: Request, scope: string, limit: number, intervalSeconds = 60) {
  const trusted = process.env.TRUSTED_IP_HEADER
  const identity = (trusted && req.headers.get(trusted)?.split(',')[0].trim()) || 'shared'
  const key = createHash('sha256').update(scope + ':' + identity).digest('hex')
  const { rows } = await db.query<{ count: number }>(`
    INSERT INTO app_rate_limits(key, bucket, count)
    VALUES($1, floor(extract(epoch from now()) / $2)::bigint * $2, 1)
    ON CONFLICT(key,bucket) DO UPDATE SET count = app_rate_limits.count + 1
    RETURNING count`, [key, intervalSeconds])
  if (rows[0].count > limit) throw new HttpError(429, 'Too many requests. Please try again shortly.')
}

export const privateJSON = (value: unknown, status = 200) => Response.json(value, { status, headers: { 'Cache-Control': 'no-store' } })
