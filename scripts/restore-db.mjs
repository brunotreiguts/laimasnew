import fs from 'node:fs'
import path from 'node:path'
import pg from 'pg'

// Counterpart to backup-db.mjs: loads the per-table JSON dumps back into a
// database. Truncates every backed-up table first (CASCADE, in one
// statement, so FK ordering doesn't matter), disables FK/trigger checks for
// the session so row insert order doesn't matter either, then restores each
// table's serial sequence to match its highest id.
const connectionString = process.env.RESTORE_DATABASE_URL
if (!connectionString) {
  console.error('Set RESTORE_DATABASE_URL to the Postgres connection string to restore into.')
  process.exit(1)
}

const inDir = process.argv[2]
if (!inDir) {
  console.error('Usage: node scripts/restore-db.mjs <backup-dir>')
  process.exit(1)
}

const manifest = JSON.parse(fs.readFileSync(path.join(inDir, '_manifest.json'), 'utf8'))
const tables = manifest.tables.map((t) => t.name)

const client = new pg.Client({ connectionString })
await client.connect()

await client.query(`TRUNCATE TABLE ${tables.map((t) => `"${t}"`).join(', ')} RESTART IDENTITY CASCADE`)
await client.query(`SET session_replication_role = 'replica'`)

for (const tablename of tables) {
  const rows = JSON.parse(fs.readFileSync(path.join(inDir, `${tablename}.json`), 'utf8'))
  if (rows.length) {
    const columns = Object.keys(rows[0])
    const values = []
    const tuples = rows.map((row, rowIndex) => {
      const placeholders = columns.map((col, colIndex) => {
        let v = row[col]
        if (v !== null && typeof v === 'object') v = JSON.stringify(v)
        values.push(v)
        return `$${rowIndex * columns.length + colIndex + 1}`
      })
      return `(${placeholders.join(', ')})`
    })
    const columnList = columns.map((c) => `"${c}"`).join(', ')
    await client.query(`INSERT INTO "${tablename}" (${columnList}) VALUES ${tuples.join(', ')}`, values)
  }

  const { rows: seqRows } = await client.query(`SELECT pg_get_serial_sequence($1, 'id') AS seq`, [tablename])
  const seq = seqRows[0]?.seq
  if (seq) {
    await client.query(
      `SELECT setval($1, COALESCE((SELECT MAX(id) FROM "${tablename}"), 1), (SELECT MAX(id) FROM "${tablename}") IS NOT NULL)`,
      [seq],
    )
  }

  console.log(`${tablename}: ${rows.length} rows`)
}

await client.query(`SET session_replication_role = 'origin'`)
await client.end()
console.log(`\nDone. ${tables.length} tables restored from ${inDir}`)
