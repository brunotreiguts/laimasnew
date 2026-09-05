import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

// This project ran on Payload's dev-mode schema push (auto-sync, local only)
// before migrations were introduced. Both the local and production databases
// already have every table/type listed in the sibling .json snapshot, so this
// baseline migration is a deliberate no-op: it exists only to record "schema
// as of 2026-09-05" in `payload_migrations`, establishing the starting point
// that future `payload migrate:create` diffs build on.
export async function up(_args: MigrateUpArgs): Promise<void> {}

export async function down(_args: MigrateDownArgs): Promise<void> {}
