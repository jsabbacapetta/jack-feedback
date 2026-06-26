import { db } from '../index'
import { responses } from '../schema'
import { eq, desc } from 'drizzle-orm'
import type { NewResponse } from '../schema'

export function getResponsesByProject(projectId: string) {
  return db
    .select()
    .from(responses)
    .where(eq(responses.projectId, projectId))
    .orderBy(desc(responses.submittedAt))
    .all()
}

export function createResponse(data: NewResponse) {
  return db.insert(responses).values(data).returning().get()
}
