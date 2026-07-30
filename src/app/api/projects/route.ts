import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { ulid } from 'ulid'
import { requireAdmin } from '@/lib/auth/session'
import { createProject, getAllProjects, isDuplicateCodeError } from '@/lib/db/queries/projects'
import type { ProjectType } from '@/types'

const PROJECT_TYPES: ProjectType[] = [
  'WORKSHOP_FACILITAZIONE',
  'CORSO_MULTISESSIONE',
  'CHANGE_MANAGEMENT',
  'MENTORING_COACHING',
  'FORMAZIONE_SPECIFICA',
]

const createSchema = z.object({
  code: z.string().min(2).max(20).regex(/^[A-Z0-9_-]+$/, 'Solo maiuscole, numeri, _ e -'),
  name: z.string().min(2).max(100),
  type: z.enum(PROJECT_TYPES as [ProjectType, ...ProjectType[]]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  location: z.string().max(100).optional(),
  description: z.string().max(500).optional(),
})

export async function GET() {
  try {
    await requireAdmin()
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const data = getAllProjects()
  return NextResponse.json(data)
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin()
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const parsed = createSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const now = new Date().toISOString()
  const id = ulid()
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'
  const qrUrl = `${baseUrl}/f/${id}`

  try {
    const project = createProject({
      id,
      code: parsed.data.code,
      name: parsed.data.name,
      type: parsed.data.type,
      date: parsed.data.date,
      location: parsed.data.location ?? null,
      description: parsed.data.description ?? null,
      qrUrl,
      createdAt: now,
      updatedAt: now,
    })

    return NextResponse.json(project, { status: 201 })
  } catch (error) {
    if (isDuplicateCodeError(error)) {
      return NextResponse.json(
        { error: 'Esiste già un progetto con questo codice' },
        { status: 409 }
      )
    }

    console.error('POST /api/projects failed', error)
    return NextResponse.json({ error: 'Errore interno del server' }, { status: 500 })
  }
}
