import fs from 'node:fs'
import EmbeddedPostgres from 'embedded-postgres'

const pg = new EmbeddedPostgres({
  databaseDir: './.pgdata',
  user: 'postgres',
  password: 'postgres',
  port: 5432,
  persistent: true,
  // Without this, initdb defaults to the Windows system locale's codepage
  // (e.g. WIN1252 on an English-US Windows install), which cannot store
  // Latvian diacritics (ā, č, ē, ģ, ī, ķ, ļ, ņ, š, ū, ž) or any non-Windows-1252
  // text at all — inserts fail with "character ... has no equivalent in
  // encoding WIN1252". Force UTF8 with the locale-neutral C collation.
  initdbFlags: ['--encoding=UTF8', '--locale=C'],
})

const command = process.argv[2]

if (command === 'stop') {
  await pg.stop()
  console.log('Local Postgres stopped.')
  process.exit(0)
}

// Only run initdb on first use — it fails if the data directory already exists.
if (!fs.existsSync('./.pgdata/PG_VERSION')) {
  await pg.initialise()
}
await pg.start()

try {
  await pg.createDatabase('laimas')
  console.log('Created database "laimas".')
} catch {
  console.log('Database "laimas" already exists.')
}

console.log('Local Postgres running on postgresql://postgres:postgres@127.0.0.1:5432/laimas')
console.log('Press Ctrl+C to stop.')

process.on('SIGINT', async () => {
  await pg.stop()
  process.exit(0)
})
process.on('SIGTERM', async () => {
  await pg.stop()
  process.exit(0)
})
