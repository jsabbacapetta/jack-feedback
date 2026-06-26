'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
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
  const [loading, setLoading] = useState(false)

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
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
        const data = await res.json()
        setError(typeof data.error === 'string' ? data.error : 'Errore nel salvataggio')
        return
      }

      const saved = await res.json()
      router.push(`/projects/${isEdit ? project!.id : saved.id}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="code">Codice progetto *</Label>
          <Input
            id="code"
            value={form.code}
            onChange={(e) => set('code', e.target.value.toUpperCase())}
            placeholder="WS_2025_01"
            disabled={isEdit}
            required
          />
          <p className="text-xs text-muted-foreground">Solo maiuscole, numeri, _ e -</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="date">Data *</Label>
          <Input
            id="date"
            type="date"
            value={form.date}
            onChange={(e) => set('date', e.target.value)}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Nome progetto *</Label>
        <Input
          id="name"
          value={form.name}
          onChange={(e) => set('name', e.target.value)}
          placeholder="Workshop Design Thinking — Acme Spa"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="type">Tipologia *</Label>
        <Select value={form.type} onValueChange={(v) => v !== null && set('type', v)} required>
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
      </div>

      <div className="space-y-2">
        <Label htmlFor="location">Luogo</Label>
        <Input
          id="location"
          value={form.location}
          onChange={(e) => set('location', e.target.value)}
          placeholder="Milano"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descrizione</Label>
        <Textarea
          id="description"
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          placeholder="Note aggiuntive sul progetto..."
          rows={3}
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={loading}>
          {loading ? 'Salvataggio...' : isEdit ? 'Aggiorna' : 'Crea progetto'}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Annulla
        </Button>
      </div>
    </form>
  )
}
