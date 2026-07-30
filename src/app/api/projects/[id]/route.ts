import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth/session'
import {
  getProjectById,
  updateProject,
  deleteProject,
  getProjectStats,
  isDuplicateCodeError,
} from '@/lib/db/queries/projects'
import type { ProjectType } from '@/types'

const PROJECT_TYPES: ProjectType[] = [
  'WORKSHOP_FACILITAZIONE',
  'CORSO_MULTISESSIONE',
  'CHANGE_MANAGEMENT',
  'MENTORING_COACHING',
  'FORMAZIONE_SPECIFICA',
]

const updateSchema = z.object({
  code: z.string().min(2).max(20).regex(/^[A-Z0-9_-]+$/).optional(),
  name: z.string().min(2).max(100).optional(),
  type: z.enum(PROJECT_TYPES as [ProjectType, ...ProjectType[]]).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  location: z.string().max(100).nullable().optional(),
  description: z.string().max(500).nullable().optional(),
})

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin()
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const project = getProjectById(id)
  if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const stats = getProjectStats(id)
  return NextResponse.json({ ...project, stats })
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin()
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const project = getProjectById(id)
  if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const body = await request.json().catch(() => null)
  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  try {
    const updated = updateProject(id, parsed.data)
    return NextResponse.json(updated)
  } catch (error) {
    if (isDuplicateCodeError(error)) {
      return NextResponse.json(
        { error: 'Esiste già un progetto con questo codice' },
        { status: 409 }
      )
    }

    console.error(`PATCH /api/projects/${id} failed`, error)
    return NextResponse.json({ error: 'Errore interno del server' }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin()
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  deleteProject(id)
  return NextResponse.json({ ok: true })
}
