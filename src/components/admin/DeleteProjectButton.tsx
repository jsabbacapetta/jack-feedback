'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Trash2 } from 'lucide-react'

export default function DeleteProjectButton({ projectId }: { projectId: string }) {
  const router = useRouter()
  const [confirm, setConfirm] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleDelete() {
    setLoading(true)
    await fetch(`/api/projects/${projectId}`, { method: 'DELETE' })
    router.push('/dashboard')
  }

  if (confirm) {
    return (
      <div className="flex items-center gap-2">
        <p className="text-sm text-destructive">Eliminare il progetto e tutte le risposte?</p>
        <Button variant="destructive" size="sm" onClick={handleDelete} disabled={loading}>
          {loading ? 'Eliminazione...' : 'Conferma'}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setConfirm(false)}>
          Annulla
        </Button>
      </div>
    )
  }

  return (
    <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => setConfirm(true)}>
      <Trash2 className="w-4 h-4 mr-1" />
      Elimina progetto
    </Button>
  )
}
