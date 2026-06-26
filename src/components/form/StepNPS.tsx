'use client'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface Props {
  value: number | null
  onChange: (v: number) => void
  onNext: () => void
}

export default function StepNPS({ value, onChange, onNext }: Props) {
  return (
    <div className="w-full max-w-md space-y-5 text-left">
      <div className="space-y-1">
        <h2 className="text-xl">Quanto raccomanderesti questo percorso?</h2>
        <p className="text-muted-foreground text-sm">0 = per niente, 10 = assolutamente sì</p>
      </div>

      <div className="grid grid-cols-11 gap-1">
        {Array.from({ length: 11 }, (_, i) => (
          <button
            key={i}
            onClick={() => onChange(i)}
            className={cn(
              'aspect-square rounded-xs border text-sm transition-colors',
              value === i
                ? 'border-foreground bg-foreground text-background'
                : 'border-border bg-transparent text-muted-foreground hover:border-foreground hover:text-foreground'
            )}
          >
            {i}
          </button>
        ))}
      </div>

      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Per niente probabile</span>
        <span>Estremamente probabile</span>
      </div>

      <Button onClick={onNext} disabled={value === null} className="w-full" size="lg">
        Continua
      </Button>
    </div>
  )
}
