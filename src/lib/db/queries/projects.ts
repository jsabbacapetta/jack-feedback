import { db } from '../index'
import { projects, responses } from '../schema'
import { eq, desc, count, avg } from 'drizzle-orm'
import type { NewProject } from '../schema'

export function getAllProjects() {
  return db.select().from(projects).orderBy(desc(projects.createdAt)).all()
}

export function getProjectById(id: string) {
  return db.select().from(projects).where(eq(projects.id, id)).get()
}

export function getProjectByCode(code: string) {
  return db.select().from(projects).where(eq(projects.code, code)).get()
}

export function createProject(data: NewProject) {
  return db.insert(projects).values(data).returning().get()
}

/**
 * True when the write failed on the `projects.code` UNIQUE constraint.
 * better-sqlite3 raises the error, drizzle may re-wrap it, so walk the cause chain.
 */
export function isDuplicateCodeError(error: unknown): boolean {
  let current: unknown = error

  for (let depth = 0; current != null && depth < 5; depth++) {
    const { code, message } = current as { code?: string; message?: string }
    if (code === 'SQLITE_CONSTRAINT_UNIQUE' || message?.includes('UNIQUE constraint failed: projects.code')) {
      return true
    }
    current = (current as { cause?: unknown }).cause
  }

  return false
}

export function updateProject(id: string, data: Partial<NewProject>) {
  return db
    .update(projects)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(projects.id, id))
    .returning()
    .get()
}

export function deleteProject(id: string) {
  return db.delete(projects).where(eq(projects.id, id)).run()
}

export function getProjectStats(projectId: string) {
  const total = db
    .select({ count: count() })
    .from(responses)
    .where(eq(responses.projectId, projectId))
    .get()

  const averages = db
    .select({
      avgNps: avg(responses.npsScore),
      avgCsat: avg(responses.csatScore),
    })
    .from(responses)
    .where(eq(responses.projectId, projectId))
    .get()

  return {
    totalResponses: total?.count ?? 0,
    avgNps: averages?.avgNps ? Number(averages.avgNps) : null,
    avgCsat: averages?.avgCsat ? Number(averages.avgCsat) : null,
  }
}
