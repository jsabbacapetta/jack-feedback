import { format } from 'date-fns'
import { it } from 'date-fns/locale'
import type { Project, Response } from '@/types'
import { getPlaceholders } from './templates'

export function generateMarkdownReport(project: Project, responses: Response[]): string {
  const reportDate = format(new Date(), 'yyyy-MM-dd')
  const projectDate = format(new Date(project.date), 'd MMMM yyyy', { locale: it })
  const avgNps = responses.length
    ? (responses.reduce((s, r) => s + r.npsScore, 0) / responses.length).toFixed(1)
    : 'N/D'
  const avgCsat = responses.length
    ? (responses.reduce((s, r) => s + r.csatScore, 0) / responses.length).toFixed(1)
    : 'N/D'

  const promoters = responses.filter((r) => r.npsScore >= 9).length
  const passives = responses.filter((r) => r.npsScore >= 7 && r.npsScore <= 8).length
  const detractors = responses.filter((r) => r.npsScore <= 6).length
  const npsIndex =
    responses.length > 0
      ? Math.round(((promoters - detractors) / responses.length) * 100)
      : null

  const placeholders = getPlaceholders(project.type)

  const roses = responses.map((r) => `- ${r.rose}`).join('\n')
  const thorns = responses.map((r) => `- ${r.thorn}`).join('\n')
  const buds = responses.map((r) => `- ${r.bud}`).join('\n')
  const deepDives = responses
    .filter((r) => r.deepDive)
    .map((r) => `- ${r.deepDive}`)
    .join('\n')

  return `---
tags:
  - feedback
  - ${placeholders.projectLabel.toLowerCase().replace(/\s*\/\s*/g, '-').replace(/\s+/g, '-')}
project_code: ${project.code}
project_name: "${project.name}"
project_type: ${project.type}
project_date: ${project.date}
location: "${project.location ?? ''}"
report_date: ${reportDate}
total_responses: ${responses.length}
avg_nps: ${avgNps}
avg_csat: ${avgCsat}
nps_index: ${npsIndex ?? 'N/D'}
---

# Feedback Report — ${project.name}

> **Tipo:** ${placeholders.projectLabel}
> **Data:** ${projectDate}${project.location ? `  \n> **Luogo:** ${project.location}` : ''}
> **Risposte raccolte:** ${responses.length}

---

## Metriche

| Metrica | Valore |
|---------|--------|
| NPS medio | ${avgNps} / 10 |
| CSAT medio | ${avgCsat} / 5 |
| NPS Index | ${npsIndex !== null ? `${npsIndex}%` : 'N/D'} |
| Promotori (9-10) | ${promoters} |
| Passivi (7-8) | ${passives} |
| Detrattori (0-6) | ${detractors} |

---

## Rose — ${placeholders.rose}

${roses || '_Nessuna risposta._'}

---

## Thorn — ${placeholders.thorn}

${thorns || '_Nessuna risposta._'}

---

## Bud — ${placeholders.bud}

${buds || '_Nessuna risposta._'}

${
  deepDives
    ? `---

## Approfondimento (NPS ≤ 6 o CSAT ≤ 2)

${deepDives}
`
    : ''
}
---

## Dettaglio risposte

${responses
  .map(
    (r, i) => `### Risposta ${i + 1}

| Campo | Valore |
|-------|--------|
| Rispondente | ${r.name || r.email ? `${r.name ?? ''}${r.name && r.email ? ' · ' : ''}${r.email ?? ''}`.trim() : 'Anonimo'} |
| NPS | ${r.npsScore} / 10 |
| CSAT | ${r.csatScore} / 5 |
| Data | ${format(new Date(r.submittedAt), 'dd/MM/yyyy HH:mm')} |

**Rose:** ${r.rose}

**Thorn:** ${r.thorn}

**Bud:** ${r.bud}
${r.deepDive ? `\n**Approfondimento:** ${r.deepDive}` : ''}`
  )
  .join('\n\n---\n\n')}
`
}

export function getReportFilename(project: Project): string {
  const date = format(new Date(), 'yyyy-MM-dd')
  return `${project.code}_feedback_${date}.md`
}
