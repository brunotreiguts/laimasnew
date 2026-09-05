import EmbeddedPostgres from 'embedded-postgres'

const pg = new EmbeddedPostgres({
  databaseDir: './.pgdata',
  user: 'postgres',
  password: 'postgres',
  port: 5432,
  persistent: true,
})

const command = process.argv[2]

if (command === 'stop') {
  await pg.stop()
  console.log('Local Postgres stopped.')
  process.exit(0)
}

await pg.initialise()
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
