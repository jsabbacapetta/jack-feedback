'use client'

import { useState } from 'react'
import type { Project } from '@/types'
import { getPlaceholders } from '@/lib/report/templates'
import StepWelcome from './StepWelcome'
import StepTextInput from './StepTextInput'
import StepNPS from './StepNPS'
import StepCSAT from './StepCSAT'
import StepDeepDive from './StepDeepDive'
import StepIdentity from './StepIdentity'
import StepThankYou from './StepThankYou'

interface FormData {
  rose: string
  thorn: string
  bud: string
  npsScore: number | null
  csatScore: number | null
  deepDive: string
  name: string
  email: string
  anonymous: boolean
}

const INITIAL: FormData = {
  rose: '',
  thorn: '',
  bud: '',
  npsScore: null,
  csatScore: null,
  deepDive: '',
  name: '',
  email: '',
  anonymous: false,
}

type Step = 'welcome' | 'rose' | 'thorn' | 'bud' | 'nps' | 'csat' | 'deepdive' | 'identity' | 'thanks'

function getNextStep(current: Step, data: FormData): Step {
  const flow: Step[] = ['welcome', 'rose', 'thorn', 'bud', 'nps', 'csat']
  const idx = flow.indexOf(current)

  if (current === 'csat') {
    const showDeepDive =
      (data.npsScore !== null && data.npsScore <= 6) ||
      (data.csatScore !== null && data.csatScore <= 2)
    return showDeepDive ? 'deepdive' : 'identity'
  }

  if (current === 'deepdive') return 'identity'
  if (current === 'identity') return 'thanks'
  if (idx >= 0 && idx < flow.length - 1) return flow[idx + 1]
  return 'thanks'
}

export default function FormOrchestrator({ project }: { project: Project }) {
  const [step, setStep] = useState<Step>('welcome')
  const [data, setData] = useState<FormData>(INITIAL)
  const [submitting, setSubmitting] = useState(false)

  const placeholders = getPlaceholders(project.type)

  function next() {
    setStep((s) => getNextStep(s, data))
  }

  function update(field: keyof FormData, value: string | number | boolean) {
    setData((d) => ({ ...d, [field]: value }))
  }

  async function submit() {
    setSubmitting(true)
    try {
      const payload = {
        projectId: project.id,
        rose: data.rose,
        thorn: data.thorn,
        bud: data.bud,
        npsScore: data.npsScore!,
        csatScore: data.csatScore!,
        deepDive: data.deepDive || undefined,
        name: data.anonymous ? undefined : data.name.trim() || undefined,
        email: data.anonymous ? undefined : data.email.trim() || undefined,
      }

      const res = await fetch('/api/responses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) throw new Error('Errore invio')
      setStep('thanks')
    } catch {
      // Fallback: store in IndexedDB for offline sync
      await storeOffline(project.id, {
        rose: data.rose,
        thorn: data.thorn,
        bud: data.bud,
        npsScore: data.npsScore!,
        csatScore: data.csatScore!,
        deepDive: data.deepDive,
        name: data.anonymous ? '' : data.name.trim(),
        email: data.anonymous ? '' : data.email.trim(),
      })
      setStep('thanks')
    } finally {
      setSubmitting(false)
    }
  }

  const totalSteps = 7
  const stepIndex: Record<Step, number> = {
    welcome: 0, rose: 1, thorn: 2, bud: 3, nps: 4, csat: 5, deepdive: 6, identity: 7, thanks: 8,
  }
  const progress = step === 'thanks' ? 100 : Math.round((stepIndex[step] / totalSteps) * 100)

  return (
    <div className="min-h-screen flex flex-col">
      {step !== 'welcome' && step !== 'thanks' && (
        <div className="h-px bg-border">
          <div
            className="h-full bg-[var(--jsc-rosso)] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      <div className="flex-1 flex items-center justify-center p-4">
        {step === 'welcome' && (
          <StepWelcome project={project} onNext={next} />
        )}
        {step === 'rose' && (
          <StepTextInput
            key="rose"
            label="rosa"
            title="Cosa ha funzionato bene"
            subtitle={placeholders.rose}
            value={data.rose}
            onChange={(v) => update('rose', v)}
            onNext={next}
          />
        )}
        {step === 'thorn' && (
          <StepTextInput
            key="thorn"
            label="spina"
            title="Cosa è stato difficile"
            subtitle={placeholders.thorn}
            value={data.thorn}
            onChange={(v) => update('thorn', v)}
            onNext={next}
          />
        )}
        {step === 'bud' && (
          <StepTextInput
            key="bud"
            label="germoglio"
            title="Cosa potrebbe crescere"
            subtitle={placeholders.bud}
            value={data.bud}
            onChange={(v) => update('bud', v)}
            onNext={next}
          />
        )}
        {step === 'nps' && (
          <StepNPS
            value={data.npsScore}
            onChange={(v) => update('npsScore', v)}
            onNext={next}
          />
        )}
        {step === 'csat' && (
          <StepCSAT
            value={data.csatScore}
            onChange={(v) => update('csatScore', v)}
            onNext={() => {
              const showDeepDive =
                (data.npsScore !== null && data.npsScore <= 6) ||
                ((data.csatScore !== null ? data.csatScore : 5) <= 2)
              setStep(showDeepDive ? 'deepdive' : 'identity')
            }}
          />
        )}
        {step === 'deepdive' && (
          <StepDeepDive
            value={data.deepDive}
            onChange={(v) => update('deepDive', v)}
            onNext={() => setStep('identity')}
            submitting={submitting}
          />
        )}
        {step === 'identity' && (
          <StepIdentity
            name={data.name}
            email={data.email}
            anonymous={data.anonymous}
            onChange={update}
            onNext={submit}
            submitting={submitting}
          />
        )}
        {step === 'thanks' && <StepThankYou projectName={project.name} />}
      </div>
    </div>
  )
}

async function storeOffline(
  projectId: string,
  data: {
    rose: string; thorn: string; bud: string
    npsScore: number; csatScore: number; deepDive: string
    name: string; email: string
  }
) {
  return new Promise<void>((resolve) => {
    const req = indexedDB.open('feedback_offline', 1)
    req.onupgradeneeded = () => {
      req.result.createObjectStore('pending', { keyPath: 'id', autoIncrement: true })
    }
    req.onsuccess = () => {
      const tx = req.result.transaction('pending', 'readwrite')
      tx.objectStore('pending').add({ projectId, ...data, queuedAt: Date.now() })
      tx.oncomplete = () => resolve()
    }
    req.onerror = () => resolve()
  })
}
