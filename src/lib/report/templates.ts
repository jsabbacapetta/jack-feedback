import type { ProjectType } from '@/types'

interface Placeholders {
  rose: string
  thorn: string
  bud: string
  projectLabel: string
}

const TEMPLATES: Record<ProjectType, Placeholders> = {
  WORKSHOP_FACILITAZIONE: {
    projectLabel: 'Workshop / Facilitazione',
    rose: 'Cosa ha funzionato meglio nel workshop? Esercizi, dinamiche, energia del gruppo.',
    thorn: 'Cosa ha creato attrito o non ha funzionato come atteso?',
    bud: 'Quale spunto o idea ti porti via? Cosa vorresti approfondire?',
  },
  CORSO_MULTISESSIONE: {
    projectLabel: 'Corso multi-sessione',
    rose: 'Quale sessione o contenuto ti ha dato più valore?',
    thorn: 'Cosa non è stato sufficientemente chiaro o approfondito?',
    bud: 'Quale tema o skill vorresti sviluppare nelle prossime sessioni?',
  },
  CHANGE_MANAGEMENT: {
    projectLabel: 'Change Management',
    rose: 'Quale aspetto del percorso di cambiamento stai apprezzando di più?',
    thorn: 'Dove senti più resistenza o difficoltà nel processo?',
    bud: 'Quale opportunità vedi emergere da questo cambiamento?',
  },
  MENTORING_COACHING: {
    projectLabel: 'Mentoring / Coaching',
    rose: 'Cosa ti ha aiutato di più nelle sessioni fino ad ora?',
    thorn: 'Su cosa senti di aver bisogno di più supporto o chiarezza?',
    bud: 'Quale obiettivo o azione vuoi portare avanti?',
  },
  FORMAZIONE_SPECIFICA: {
    projectLabel: 'Formazione specifica',
    rose: 'Quale contenuto o strumento trovi più applicabile al tuo lavoro?',
    thorn: 'Cosa ha reso difficile l\'apprendimento o l\'applicazione?',
    bud: 'Quale nuovo approccio o tecnica vuoi sperimentare?',
  },
}

export function getPlaceholders(type: ProjectType): Placeholders {
  return TEMPLATES[type]
}
