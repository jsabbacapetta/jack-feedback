import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { format } from 'date-fns'
import { it } from 'date-fns/locale'
import { getProjectByCode } from '@/lib/db/queries/projects'
import { PROJECT_TYPE_LABELS } from '@/lib/constants'
import PublicQR from '@/components/PublicQR'
import type { ProjectType } from '@/types'

export const dynamic = 'force-dynamic'

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>
}): Promise<Metadata> {
  const { code } = await params
  const project = getProjectByCode(code)
  return {
    title: project ? `QR · ${project.name}` : 'QR Code',
    robots: { index: false },
  }
}

export default async function PublicQRPage({
  params,
}: {
  params: Promise<{ code: string }>
}) {
  const { code } = await params
  const project = getProjectByCode(code)
  if (!project) notFound()

  const url = project.qrUrl ?? `${BASE_URL}/f/${project.id}`

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-8 text-center">
        <div className="space-y-1">
          <p className="meta-label">{PROJECT_TYPE_LABELS[project.type as ProjectType]}</p>
          <h1 className="text-2xl">{project.name}</h1>
          <p className="text-sm text-muted-foreground">
            {format(new Date(project.date), 'd MMMM yyyy', { locale: it })}
            {project.location && ` · ${project.location}`}
          </p>
        </div>

        <p className="text-base text-muted-foreground">
          Inquadra il QR code per lasciare il tuo feedback
        </p>

        <PublicQR url={url} code={project.code} />
      </div>
    </main>
  )
}
