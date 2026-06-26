'use client'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface Props {
  value: number | null
  onChange: (v: number) => void
  onNext: () => void
}

const OPTIONS = [
  { score: 1, label: 'Pessimo', emoji: '😞' },
  { score: 2, label: 'Scarso', emoji: '😕' },
  { score: 3, label: 'Nella norma', emoji: '😐' },
  { score: 4, label: 'Buono', emoji: '🙂' },
  { score: 5, label: 'Eccellente', emoji: '😄' },
]

export default function StepCSAT({ value, onChange, onNext }: Props) {
  return (
    <div className="w-full max-w-md space-y-5">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold">Come valuteresti l'esperienza complessiva?</h2>
        <p className="text-muted-foreground text-sm">CSAT — Customer Satisfaction</p>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {OPTIONS.map((opt) => (
          <button
            key={opt.score}
            onClick={() => onChange(opt.score)}
            className={cn(
              'flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all',
              value === opt.score
                ? 'border-primary bg-primary/10 scale-105'
                : 'border-muted bg-muted/30 hover:border-muted-foreground'
            )}
          >
            <span className="text-2xl">{opt.emoji}</span>
            <span className="text-xs font-medium text-center leading-tight">{opt.label}</span>
          </button>
        ))}
      </div>

      <Button onClick={onNext} disabled={value === null} className="w-full" size="lg">
        Continua
      </Button>
    </div>
  )
}
