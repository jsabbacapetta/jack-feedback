'use client'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

interface Props {
  label: string
  title: string
  subtitle: string
  value: string
  onChange: (v: string) => void
  onNext: () => void
}

export default function StepTextInput({ label, title, subtitle, value, onChange, onNext }: Props) {
  return (
    <div className="w-full max-w-md space-y-5 text-left">
      <div className="space-y-2">
        <p className="meta-label flex items-center gap-2">
          <span className="text-[var(--jsc-rosso)]">→</span>
          {label}
        </p>
        <h2 className="text-xl">{title}</h2>
        <p className="text-muted-foreground text-sm">{subtitle}</p>
      </div>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Scrivi qui..."
        rows={5}
        className="resize-none"
        autoFocus
      />
      <Button
        onClick={onNext}
        disabled={!value.trim()}
        className="w-full"
        size="lg"
      >
        Continua
      </Button>
    </div>
  )
}
