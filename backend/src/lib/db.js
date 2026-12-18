import pg from 'pg'
import { env } from '../config/env.js'

// Return BIGINT/COUNT columns as numbers instead of strings. Every value we
// store (file sizes, counts) is far below Number.MAX_SAFE_INTEGER.
pg.types.setTypeParser(pg.types.builtins.INT8, Number)

export const pool = new pg.Pool({ connectionString: env.DATABASE_URL })

// An idle client can fail (e.g. when the database restarts). Without a
// listener that error would crash the process; the pool replaces the client.
pool.on('error', (err) => console.error('Idle Postgres client error:', err))

export async function query(text, params) {
  const { rows } = await pool.query(text, params)
  return rows
}

// Runs `work` inside a transaction. `work` receives an executor with the same
// `query` signature as above, so repository code reads the same either way.
export async function withTransaction(work) {
  const client = await pool.connect()
  const tx = {
    query: async (text, params) => (await client.query(text, params)).rows,
  }

  try {
    await client.query('BEGIN')
    const result = await work(tx)
    await client.query('COMMIT')
    return result
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {})
    throw err
  } finally {
    client.release()
  }
}
