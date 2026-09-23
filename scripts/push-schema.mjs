import { getPayload } from 'payload'
import config from '../src/payload.config.ts'

// One-off: initializing Payload outside a `payload migrate*` command runs
// the normal dev-mode schema push (see @payloadcms/db-postgres connect.js),
// which creates/updates tables to match the current collections/globals —
// the same mechanism that originally built the schema against Neon.
const payload = await getPayload({ config })
console.log('Schema push complete.')
await payload.destroy()
