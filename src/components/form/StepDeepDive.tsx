'use client'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

interface Props {
  value: string
  onChange: (v: string) => void
  onNext: () => void
  submitting: boolean
}

export default function StepDeepDive({ value, onChange, onNext, submitting }: Props) {
  return (
    <div className="w-full max-w-md space-y-5">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold">Vuoi condividere qualcosa in più?</h2>
        <p className="text-muted-foreground text-sm">
          Hai espresso qualche riserva. Cosa potrebbe migliorare l'esperienza? (facoltativo)
        </p>
      </div>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Scrivi qui il tuo feedback più dettagliato..."
        rows={5}
        className="resize-none"
        autoFocus
      />
      <Button onClick={onNext} disabled={submitting} className="w-full" size="lg">
        {submitting ? 'Invio in corso...' : 'Invia feedback'}
      </Button>
    </div>
  )
}
