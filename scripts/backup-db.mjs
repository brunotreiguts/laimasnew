import fs from 'node:fs'
import path from 'node:path'
import pg from 'pg'

// One-off backup script: dumps every row of every base table in the
// `public` schema to one JSON file per table. Not a substitute for a
// real `pg_dump` (no DDL, no indexes/constraints) — the schema itself
// is already versioned via src/migrations/. This captures the data.
const connectionString = process.env.BACKUP_DATABASE_URL
if (!connectionString) {
  console.error('Set BACKUP_DATABASE_URL to the Postgres connection string to back up.')
  process.exit(1)
}

const outDir = process.argv[2]
if (!outDir) {
  console.error('Usage: node scripts/backup-db.mjs <output-dir>')
  process.exit(1)
}
fs.mkdirSync(outDir, { recursive: true })

const client = new pg.Client({ connectionString })
await client.connect()

const { rows: tables } = await client.query(`
  SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename
`)

const manifest = { dumpedAt: new Date().toISOString(), tables: [] }
for (const { tablename } of tables) {
  const { rows } = await client.query(`SELECT * FROM "${tablename}"`)
  fs.writeFileSync(path.join(outDir, `${tablename}.json`), JSON.stringify(rows, null, 2))
  manifest.tables.push({ name: tablename, rowCount: rows.length })
  console.log(`${tablename}: ${rows.length} rows`)
}

fs.writeFileSync(path.join(outDir, '_manifest.json'), JSON.stringify(manifest, null, 2))
await client.end()
console.log(`\nDone. ${manifest.tables.length} tables written to ${outDir}`)
