'use client'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface Props {
  value: number | null
  onChange: (v: number) => void
  onNext: () => void
}

const OPTIONS = [
  { score: 1, label: 'Pessimo' },
  { score: 2, label: 'Scarso' },
  { score: 3, label: 'Nella norma' },
  { score: 4, label: 'Buono' },
  { score: 5, label: 'Eccellente' },
]

export default function StepCSAT({ value, onChange, onNext }: Props) {
  return (
    <div className="w-full max-w-md space-y-5 text-left">
      <div className="space-y-1">
        <h2 className="text-xl">Come valuteresti l&apos;esperienza complessiva?</h2>
        <p className="text-muted-foreground text-sm">Da 1 (pessimo) a 5 (eccellente)</p>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {OPTIONS.map((opt) => (
          <button
            key={opt.score}
            onClick={() => onChange(opt.score)}
            className={cn(
              'flex flex-col items-center gap-1.5 p-3 rounded-xs border transition-colors',
              value === opt.score
                ? 'border-foreground bg-foreground text-background'
                : 'border-border bg-transparent text-muted-foreground hover:border-foreground hover:text-foreground'
            )}
          >
            <span className="text-2xl font-light leading-none">{opt.score}</span>
            <span className="text-[0.625rem] text-center leading-tight tracking-wide">{opt.label}</span>
          </button>
        ))}
      </div>

      <Button onClick={onNext} disabled={value === null} className="w-full" size="lg">
        Continua
      </Button>
    </div>
  )
}
