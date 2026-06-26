export type ProjectType =
  | 'WORKSHOP_FACILITAZIONE'
  | 'CORSO_MULTISESSIONE'
  | 'CHANGE_MANAGEMENT'
  | 'MENTORING_COACHING'
  | 'FORMAZIONE_SPECIFICA'

export interface Project {
  id: string
  code: string
  name: string
  type: ProjectType
  date: string
  location: string | null
  description: string | null
  qrUrl: string | null
  createdAt: string
  updatedAt: string
}

export interface Response {
  id: string
  projectId: string
  rose: string
  thorn: string
  bud: string
  npsScore: number
  csatScore: number
  deepDive: string | null
  name: string | null
  email: string | null
  submittedAt: string
}

export interface ProjectStats {
  totalResponses: number
  avgNps: number | null
  avgCsat: number | null
  npsDistribution: Record<number, number>
}
