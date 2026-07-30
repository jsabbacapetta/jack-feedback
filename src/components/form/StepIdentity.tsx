'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface Props {
  name: string
  email: string
  anonymous: boolean
  onChange: (field: 'name' | 'email' | 'anonymous', value: string | boolean) => void
  onNext: () => void
  submitting: boolean
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function StepIdentity({
  name,
  email,
  anonymous,
  onChange,
  onNext,
  submitting,
}: Props) {
  const emailInvalid = !anonymous && email.trim().length > 0 && !EMAIL_RE.test(email.trim())
  const canSubmit = !submitting && (anonymous || !emailInvalid)

  return (
    <div className="w-full max-w-md space-y-5 text-left">
      <div className="space-y-2">
        <p className="meta-label flex items-center gap-2">
          <span className="text-[var(--jsc-rosso)]">→</span>
          chi sei
        </p>
        <h2 className="text-xl">Vuoi lasciare un contatto?</h2>
        <p className="text-muted-foreground text-sm">
          Nome ed email sono facoltativi: servono solo se desideri essere ricontattato/a.
          Puoi inviare il feedback in forma del tutto anonima.
        </p>
      </div>

      <div className={anonymous ? 'space-y-4 opacity-50 pointer-events-none' : 'space-y-4'}>
        <div className="space-y-1.5">
          <Label htmlFor="resp-name">Nome</Label>
          <Input
            id="resp-name"
            value={name}
            onChange={(e) => onChange('name', e.target.value)}
            placeholder="Il tuo nome"
            disabled={anonymous}
            autoComplete="name"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="resp-email">Email</Label>
          <Input
            id="resp-email"
            type="email"
            value={email}
            onChange={(e) => onChange('email', e.target.value)}
            placeholder="nome@esempio.it"
            disabled={anonymous}
            autoComplete="email"
            aria-invalid={emailInvalid}
          />
          {emailInvalid && (
            <p className="text-xs text-[var(--jsc-rosso)]">Inserisci un&apos;email valida.</p>
          )}
        </div>
      </div>

      <label className="flex items-center gap-2.5 cursor-pointer select-none text-sm">
        <input
          type="checkbox"
          checked={anonymous}
          onChange={(e) => onChange('anonymous', e.target.checked)}
          className="h-4 w-4 accent-[var(--jsc-rosso)]"
        />
        Preferisco restare anonimo/a
      </label>

      <Button onClick={onNext} disabled={!canSubmit} className="w-full" size="lg">
        {submitting ? 'Invio in corso...' : 'Invia feedback'}
      </Button>
    </div>
  )
}
