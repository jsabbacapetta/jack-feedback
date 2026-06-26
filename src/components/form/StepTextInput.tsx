'use client'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

interface Props {
  color: 'green' | 'red' | 'blue'
  emoji: string
  title: string
  subtitle: string
  value: string
  onChange: (v: string) => void
  onNext: () => void
}

const colorMap = {
  green: 'text-green-600',
  red: 'text-red-600',
  blue: 'text-blue-600',
}

export default function StepTextInput({ color, emoji, title, subtitle, value, onChange, onNext }: Props) {
  return (
    <div className="w-full max-w-md space-y-5">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-3xl">{emoji}</span>
          <h2 className={`text-xl font-semibold ${colorMap[color]}`}>{title}</h2>
        </div>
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
