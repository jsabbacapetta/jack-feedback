'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Field } from '@base-ui/react/field'
import { Form } from '@base-ui/react/form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PROJECT_TYPE_LABELS } from '@/lib/constants'
import type { ProjectType, Project } from '@/types'

interface Props {
  project?: Project
}

type FieldErrors = Record<string, string[]>

/** Extracts the per-field messages of a zod `flatten()` error body, if that's what came back. */
function zodFieldErrors(data: unknown): FieldErrors | null {
  const fieldErrors = (data as { error?: { fieldErrors?: FieldErrors } } | null)?.error?.fieldErrors
  return fieldErrors && Object.keys(fieldErrors).length > 0 ? fieldErrors : null
}

/** Turns anything else the API may return — a plain string, or no JSON at all — into readable text. */
function errorMessage(data: unknown, status: number): string {
  const error = (data as { error?: unknown } | null)?.error
  return typeof error === 'string' ? error : `Errore nel salvataggio (HTTP ${status})`
}

export default function ProjectForm({ project }: Props) {
  const router = useRouter()
  const isEdit = !!project

  const [form, setForm] = useState({
    code: project?.code ?? '',
    name: project?.name ?? '',
    type: project?.type ?? '' as ProjectType | '',
    date: project?.date ?? '',
    location: project?.location ?? '',
    description: project?.description ?? '',
  })
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [loading, setLoading] = useState(false)

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setFieldErrors({})
    setLoading(true)

    try {
      const url = isEdit ? `/api/projects/${project!.id}` : '/api/projects'
      const method = isEdit ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          location: form.location || undefined,
          description: form.description || undefined,
        }),
      })

      if (!res.ok) {
        // The body may not be JSON at all (e.g. an unhandled server error), so
        // never let parsing throw — that would swallow the message entirely.
        const data = await res.json().catch(() => null)
        const fields = zodFieldErrors(data)

        if (fields) {
          setFieldErrors(fields)
        } else {
          setError(errorMessage(data, res.status))
        }
        return
      }

      const saved = await res.json()
      router.push(`/projects/${isEdit ? project!.id : saved.id}`)
    } catch {
      setError('Impossibile contattare il server. Controlla la connessione e riprova.')
    } finally {
      setLoading(false)
    }
  }

  return (
    // Base UI's Form is what makes validation visible: it runs the checks on
    // submit, focuses the first invalid control and lets each Field.Error
    // render. A plain <form> leaves the Select's required state enforced by a
    // hidden, off-screen input — the browser blocks the submit and no message
    // can be shown, so the button looks dead. `errors` maps the server's zod
    // fieldErrors onto the matching Field.Root `name`.
    <Form errors={fieldErrors} onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Field.Root name="code" className="space-y-2">
          <Field.Label render={<Label />}>Codice progetto *</Field.Label>
          <Input
            id="code"
            value={form.code}
            onChange={(e) => set('code', e.target.value.toUpperCase())}
            placeholder="WS_2025_01"
            disabled={isEdit}
            required
          />
          <Field.Description className="text-xs text-muted-foreground">
            Solo maiuscole, numeri, _ e -
          </Field.Description>
          <Field.Error className="text-sm text-destructive" />
        </Field.Root>

        <Field.Root name="date" className="space-y-2">
          <Field.Label render={<Label />}>Data *</Field.Label>
          <Input
            id="date"
            type="date"
            value={form.date}
            onChange={(e) => set('date', e.target.value)}
            required
          />
          <Field.Error className="text-sm text-destructive" />
        </Field.Root>
      </div>

      <Field.Root name="name" className="space-y-2">
        <Field.Label render={<Label />}>Nome progetto *</Field.Label>
        <Input
          id="name"
          value={form.name}
          onChange={(e) => set('name', e.target.value)}
          placeholder="Workshop Design Thinking — Acme Spa"
          required
        />
        <Field.Error className="text-sm text-destructive" />
      </Field.Root>

      <Field.Root name="type" className="space-y-2">
        {/* The trigger is a <button>, which a native <label> must not target. */}
        <Field.Label
          nativeLabel={false}
          render={<div />}
          className="flex items-center gap-2 text-sm leading-none font-medium select-none"
        >
          Tipologia *
        </Field.Label>
        {/* `items` lets Select.Value show the label ("Workshop") instead of the
            raw value ("WORKSHOP_FACILITAZIONE") when editing an existing
            project, where the popup has never been opened. */}
        <Select
          items={PROJECT_TYPE_LABELS}
          value={form.type}
          onValueChange={(v) => v !== null && set('type', v)}
          required
        >
          <SelectTrigger id="type">
            <SelectValue placeholder="Seleziona tipologia..." />
          </SelectTrigger>
          <SelectContent>
            {(Object.entries(PROJECT_TYPE_LABELS) as [ProjectType, string][]).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {/* The hidden input backing the Select would say "fill out this field",
            so the empty case gets its own wording; anything the server reports
            renders through the second node, mounted only when there is one. */}
        <Field.Error match="valueMissing" className="text-sm text-destructive">
          Seleziona una tipologia
        </Field.Error>
        {fieldErrors.type != null && <Field.Error match className="text-sm text-destructive" />}
      </Field.Root>

      <Field.Root name="location" className="space-y-2">
        <Field.Label render={<Label />}>Luogo</Field.Label>
        <Input
          id="location"
          value={form.location}
          onChange={(e) => set('location', e.target.value)}
          placeholder="Milano"
        />
        <Field.Error className="text-sm text-destructive" />
      </Field.Root>

      <Field.Root name="description" className="space-y-2">
        <Field.Label render={<Label />}>Descrizione</Field.Label>
        <Field.Control
          render={<Textarea rows={3} />}
          id="description"
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          placeholder="Note aggiuntive sul progetto..."
        />
        <Field.Error className="text-sm text-destructive" />
      </Field.Root>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={loading}>
          {loading ? 'Salvataggio...' : isEdit ? 'Aggiorna' : 'Crea progetto'}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Annulla
        </Button>
      </div>
    </Form>
  )
}
