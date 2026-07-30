import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { ulid } from 'ulid'
import { getProjectById } from '@/lib/db/queries/projects'
import { createResponse } from '@/lib/db/queries/responses'
import { sendNewFeedbackNotification } from '@/lib/email/mailer'
import type { Project, Response } from '@/types'

const submitSchema = z.object({
  projectId: z.string().min(1),
  rose: z.string().min(1).max(1000),
  thorn: z.string().min(1).max(1000),
  bud: z.string().min(1).max(1000),
  npsScore: z.number().int().min(0).max(10),
  csatScore: z.number().int().min(1).max(5),
  deepDive: z.string().max(2000).optional(),
  name: z.string().max(200).optional(),
  email: z.string().email().max(320).optional().or(z.literal('')),
})

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  const parsed = submitSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const project = getProjectById(parsed.data.projectId)
  if (!project) {
    return NextResponse.json({ error: 'Progetto non trovato' }, { status: 404 })
  }

  const response = createResponse({
    id: ulid(),
    projectId: parsed.data.projectId,
    rose: parsed.data.rose,
    thorn: parsed.data.thorn,
    bud: parsed.data.bud,
    npsScore: parsed.data.npsScore,
    csatScore: parsed.data.csatScore,
    deepDive: parsed.data.deepDive ?? null,
    name: parsed.data.name?.trim() || null,
    email: parsed.data.email?.trim() || null,
    submittedAt: new Date().toISOString(),
  })

  // Notifica email (fire-and-forget): non blocca la risposta al partecipante e
  // non può comunque fallire — sendNewFeedbackNotification ingoia gli errori.
  void sendNewFeedbackNotification(project as Project, response as unknown as Response)

  return NextResponse.json({ ok: true, id: response.id }, { status: 201 })
}
