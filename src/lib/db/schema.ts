import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core'
import type { ProjectType } from '@/types'

export const projects = sqliteTable('projects', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  type: text('type').$type<ProjectType>().notNull(),
  date: text('date').notNull(),
  location: text('location'),
  description: text('description'),
  qrUrl: text('qr_url'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
})

export const responses = sqliteTable('responses', {
  id: text('id').primaryKey(),
  projectId: text('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  rose: text('rose').notNull(),
  thorn: text('thorn').notNull(),
  bud: text('bud').notNull(),
  npsScore: integer('nps_score').notNull(),
  csatScore: integer('csat_score').notNull(),
  deepDive: text('deep_dive'),
  name: text('name'),
  email: text('email'),
  submittedAt: text('submitted_at').notNull(),
})

export type ProjectRow = typeof projects.$inferSelect
export type NewProject = typeof projects.$inferInsert
export type ResponseRow = typeof responses.$inferSelect
export type NewResponse = typeof responses.$inferInsert
