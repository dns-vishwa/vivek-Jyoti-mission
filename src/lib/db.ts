import { Pool, type PoolClient } from 'pg'

const registry = globalThis as typeof globalThis & { vjmPool?: Pool }
export const db = registry.vjmPool ??= new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 8,
  connectionTimeoutMillis: 4000,
  statement_timeout: 12000,
})

export async function transaction<T>(callback: (client: PoolClient) => Promise<T>) {
  const client = await db.connect()
  try {
    await client.query('BEGIN')
    const result = await callback(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}
