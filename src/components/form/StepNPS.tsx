'use client'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface Props {
  value: number | null
  onChange: (v: number) => void
  onNext: () => void
}

function npsColor(score: number) {
  if (score <= 6) return 'border-red-400 bg-red-50 text-red-700 hover:bg-red-100'
  if (score <= 8) return 'border-yellow-400 bg-yellow-50 text-yellow-700 hover:bg-yellow-100'
  return 'border-green-400 bg-green-50 text-green-700 hover:bg-green-100'
}

export default function StepNPS({ value, onChange, onNext }: Props) {
  return (
    <div className="w-full max-w-md space-y-5">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold">Quanto raccomanderesti questo percorso?</h2>
        <p className="text-muted-foreground text-sm">0 = per niente, 10 = assolutamente sì</p>
      </div>

      <div className="grid grid-cols-11 gap-1">
        {Array.from({ length: 11 }, (_, i) => (
          <button
            key={i}
            onClick={() => onChange(i)}
            className={cn(
              'aspect-square rounded-lg border-2 font-semibold text-sm transition-all',
              value === i
                ? `${npsColor(i)} ring-2 ring-offset-1 ring-primary scale-105`
                : 'border-muted bg-muted/30 hover:border-muted-foreground'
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
