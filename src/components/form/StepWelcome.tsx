import { Button } from '@/components/ui/button'
import type { Project } from '@/types'
import { PROJECT_TYPE_LABELS } from '@/lib/constants'
import type { ProjectType } from '@/types'

export default function StepWelcome({ project, onNext }: { project: Project; onNext: () => void }) {
  return (
    <div className="w-full max-w-md text-left space-y-6">
      <div className="space-y-2">
        <p className="meta-label">{PROJECT_TYPE_LABELS[project.type as ProjectType]}</p>
        <h1 className="text-3xl">{project.name}</h1>
      </div>
      <p className="text-muted-foreground">
        Condividi la tua esperienza in pochi minuti. Il tuo feedback aiuta a migliorare il percorso.
      </p>
      <p className="meta-label">rosa · spina · germoglio</p>
      <Button onClick={onNext} size="lg" className="w-full">
        Inizia il feedback
      </Button>
    </div>
  )
}
