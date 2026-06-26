import Link from 'next/link'
import { format } from 'date-fns'
import { it } from 'date-fns/locale'
import { getAllProjects, getProjectStats } from '@/lib/db/queries/projects'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { PROJECT_TYPE_LABELS } from '@/lib/constants'
import { cn } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export default function DashboardPage() {
  const projects = getAllProjects()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Progetti</h1>
        <Link href="/projects/new" className={cn(buttonVariants({ size: 'sm' }))}>
          <Plus className="w-4 h-4 mr-1" />
          Nuovo
        </Link>
      </div>

      {projects.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Nessun progetto ancora. Crea il primo!
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {projects.map((project) => {
            const stats = getProjectStats(project.id)
            return (
              <Link key={project.id} href={`/projects/${project.id}`}>
                <Card className="hover:border-foreground/30 transition-colors cursor-pointer">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <CardTitle className="text-base">{project.name}</CardTitle>
                        <p className="text-xs text-muted-foreground font-mono mt-0.5">{project.code}</p>
                      </div>
                      <Badge variant="secondary" className="shrink-0 text-xs">
                        {PROJECT_TYPE_LABELS[project.type as keyof typeof PROJECT_TYPE_LABELS]}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{format(new Date(project.date), 'd MMM yyyy', { locale: it })}</span>
                      {project.location && <span>· {project.location}</span>}
                      <span className="ml-auto">
                        {stats.totalResponses} risposta{stats.totalResponses !== 1 ? 'e' : ''}
                      </span>
                      {stats.avgNps !== null && (
                        <span>NPS {stats.avgNps.toFixed(1)}</span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
