import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth/session'
import { getProjectById } from '@/lib/db/queries/projects'
import { getResponsesByProject } from '@/lib/db/queries/responses'
import { generateMarkdownReport, getReportFilename } from '@/lib/report/generator'
import type { Project, Response } from '@/types'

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

  const rawResponses = getResponsesByProject(id)
  const markdown = generateMarkdownReport(project as Project, rawResponses as unknown as Response[])
  const filename = getReportFilename(project as Project)

  return new NextResponse(markdown, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  })
}
