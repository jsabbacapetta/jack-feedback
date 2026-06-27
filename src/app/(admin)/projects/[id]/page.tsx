import { notFound } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'
import { it } from 'date-fns/locale'
import { getProjectById, getProjectStats } from '@/lib/db/queries/projects'
import { getResponsesByProject } from '@/lib/db/queries/responses'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Edit, Download, QrCode } from 'lucide-react'
import { PROJECT_TYPE_LABELS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import QRDisplay from '@/components/admin/QRDisplay'
import DeleteProjectButton from '@/components/admin/DeleteProjectButton'
import type { ProjectType } from '@/types'

export const dynamic = 'force-dynamic'

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const project = getProjectById(id)
  if (!project) notFound()

  const stats = getProjectStats(id)
  const responses = getResponsesByProject(id)

  const promoters = responses.filter((r) => r.npsScore >= 9).length
  const passives = responses.filter((r) => r.npsScore >= 7 && r.npsScore <= 8).length
  const detractors = responses.filter((r) => r.npsScore <= 6).length
  const npsIndex =
    responses.length > 0
      ? Math.round(((promoters - detractors) / responses.length) * 100)
      : null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl">{project.name}</h1>
            <Badge variant="secondary">
              {PROJECT_TYPE_LABELS[project.type as ProjectType]}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            <span className="font-mono">{project.code}</span>
            {' · '}
            {format(new Date(project.date), 'd MMMM yyyy', { locale: it })}
            {project.location && ` · ${project.location}`}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <Link
            href={`/projects/${id}/edit`}
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
          >
            <Edit className="w-4 h-4 mr-1" />
            Modifica
          </Link>
          <a
            href={`/api/reports/${id}`}
            download
            className={cn(buttonVariants({ size: 'sm' }))}
          >
            <Download className="w-4 h-4 mr-1" />
            Report .md
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Statistiche</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Stat label="Risposte" value={String(stats.totalResponses)} />
              <Stat label="NPS medio" value={stats.avgNps !== null ? stats.avgNps.toFixed(1) : '—'} />
              <Stat label="CSAT medio" value={stats.avgCsat !== null ? stats.avgCsat.toFixed(1) : '—'} />
              <Stat label="NPS Index" value={npsIndex !== null ? `${npsIndex}%` : '—'} />
            </div>
            {responses.length > 0 && (
              <>
                <Separator />
                <div className="grid grid-cols-3 gap-2 text-center text-sm">
                  <div>
                    <p className="text-positive text-lg">{promoters}</p>
                    <p className="meta-label">Promotori</p>
                  </div>
                  <div>
                    <p className="text-neutral text-lg">{passives}</p>
                    <p className="meta-label">Passivi</p>
                  </div>
                  <div>
                    <p className="text-negative text-lg">{detractors}</p>
                    <p className="meta-label">Detrattori</p>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* QR */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <QrCode className="w-4 h-4" />
              QR Code
            </CardTitle>
          </CardHeader>
          <CardContent>
            {project.qrUrl && <QRDisplay url={project.qrUrl} code={project.code} />}
          </CardContent>
        </Card>
      </div>

      {/* Responses */}
      {responses.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ultime risposte</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {responses.slice(0, 10).map((r) => (
              <div key={r.id} className="border rounded-xs p-4 space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Badge variant="outline">NPS {r.npsScore}</Badge>
                  <Badge variant="outline">CSAT {r.csatScore}</Badge>
                  <span className="text-muted-foreground">
                    {r.name || r.email ? (
                      <>
                        {r.name}
                        {r.name && r.email ? ' · ' : ''}
                        {r.email}
                      </>
                    ) : (
                      <span className="italic">Anonimo</span>
                    )}
                  </span>
                  <span className="text-muted-foreground ml-auto">
                    {format(new Date(r.submittedAt), 'dd/MM/yyyy HH:mm')}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                  <div>
                    <p className="meta-label mb-1 text-positive">Rosa</p>
                    <p className="text-muted-foreground">{r.rose}</p>
                  </div>
                  <div>
                    <p className="meta-label mb-1 text-negative">Spina</p>
                    <p className="text-muted-foreground">{r.thorn}</p>
                  </div>
                  <div>
                    <p className="meta-label mb-1 text-growth">Germoglio</p>
                    <p className="text-muted-foreground">{r.bud}</p>
                  </div>
                </div>
                {r.deepDive && (
                  <div className="text-sm border-t pt-2">
                    <p className="meta-label mb-1">Approfondimento</p>
                    <p>{r.deepDive}</p>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="pt-2">
        <DeleteProjectButton projectId={id} />
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-border rounded-xs p-3">
      <p className="meta-label">{label}</p>
      <p className="text-2xl font-light mt-1">{value}</p>
    </div>
  )
}
