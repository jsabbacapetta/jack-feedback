import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import * as schema from './schema'
import path from 'path'
import fs from 'fs'

const dbPath = process.env.DATABASE_PATH ?? './data/feedback.db'
const dbDir = path.dirname(path.resolve(dbPath))

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true })
}

const sqlite = new Database(dbPath)
sqlite.pragma('journal_mode = WAL')
sqlite.pragma('foreign_keys = ON')

export const db = drizzle(sqlite, { schema })

// Apply pending Drizzle migrations on startup. drizzle-kit is not present in the
// production standalone image, so migrations are applied programmatically here.
// Idempotent: drizzle records applied migrations in __drizzle_migrations.
// Skipped during `next build` (no schema reachable / not needed at build time).
if (process.env.NEXT_PHASE !== 'phase-production-build') {
  const migrationsFolder = process.env.DRIZZLE_MIGRATIONS_DIR ?? './db/migrations'
  if (fs.existsSync(migrationsFolder)) {
    migrate(db, { migrationsFolder })
  }
}
