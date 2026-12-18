import { createApp } from './app.js'
import { env } from './config/env.js'
import { pool } from './lib/db.js'

const SHUTDOWN_TIMEOUT_MS = 10_000

const server = createApp().listen(env.PORT, () => {
  console.log(`Server listening on port ${env.PORT} (${env.NODE_ENV})`)
})

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(
      `Port ${env.PORT} is already in use, probably by another instance of ` +
        'this server. Stop it (`lsof -ti tcp:<port> | xargs kill`) or set a ' +
        'different PORT in backend/.env.',
    )
  } else {
    console.error(err)
  }
  process.exit(1)
})

// Railway sends SIGTERM on redeploy. Stop accepting connections, let
// in-flight requests finish, then close the database pool.
function shutdown(signal) {
  console.log(`${signal} received, shutting down`)

  server.close(async () => {
    await pool.end()
    process.exit(0)
  })

  setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS).unref()
}

process.once('SIGTERM', shutdown)
process.once('SIGINT', shutdown)
