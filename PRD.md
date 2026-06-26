# PRD — Feedback Collector
**Versione**: 1.0 | **Data**: 2026-06-25 | **Autore**: Jacopo Sabbacapetta

---

## 1. Vision

Uno strumento personale e leggero per raccogliere, archiviare e analizzare i feedback dei partecipanti ai propri interventi di facilitazione, formazione e consulenza. L'obiettivo è trasformare la voce dei partecipanti in un asset di conoscenza strutturato, integrato con il vault Obsidian, senza dipendere da tool esterni o abbonamenti ricorrenti.

---

## 2. Contesto

Jacopo Sabbacapetta è un consulente e facilitatore indipendente dal 2016. Si definisce progettista di processi collaborativi: non trasmette contenuti, disegna esperienze di apprendimento dove le soluzioni emergono dal gruppo. Lavora prevalentemente in contesti B2B con PMI italiane (e clienti internazionali) tramite partnership con Quid Life, Sky Walker e SheTech.

Metodologie core: LEGO Serious Play (~100+ sessioni), Design Thinking, Liberating Structures, Training from the Back of the Room, Learning Arches.

Gestisce annualmente 20–30 progetti distinti, 8–15 clienti attivi, ~150–250 giorni-uomo di erogazione. Ad oggi **non raccoglie feedback in modo sistematico**. Il sistema di knowledge management personale è Obsidian (vault su iCloud), organizzato con convenzione `p-YY-NNN_cliente_progetto`.

---

## 3. Problema

- Nessun sistema di feedback → impossibile tracciare la qualità percepita nel tempo e tra progetti
- I tool esistenti (Typeform, Google Forms) non si integrano con Obsidian e richiedono abbonamenti
- La raccolta ad hoc è dispersiva e non produce dati comparabili
- Assenza di benchmark personale su NPS/CSAT: non si sa se si sta migliorando

---

## 4. Utenti

### Admin — Jacopo
- Crea e gestisce i progetti
- Genera QR code da proiettare o stampare durante gli eventi
- Consulta risultati live e statistiche aggregate
- Scarica report `.md` compatibili con Obsidian

### Partecipante (end user del form)
- Scansiona un QR code con il telefono personale
- Compila un form breve in italiano (3–5 minuti)
- Non crea account, non si registra
- Può rispondere anonimamente o lasciare il proprio nome

---

## 5. Funzionalità

### 5.1 Admin Panel

#### Gestione Progetti

Creazione progetto con i seguenti campi:

| Campo | Tipo | Note |
|-------|------|------|
| Codice progetto | testo | Es. `p-25-046` — inserito manualmente, segue convenzione Obsidian |
| Nome progetto | testo | Es. "Governance Ambrosiaterrae" |
| Cliente / organizzazione | testo | Es. "Quid Life" |
| Tipo progetto | enum | Vedi §5.2 |
| Data evento | data | Determina l'apertura della finestra di raccolta |
| Partecipanti attesi | numero | Per calcolare il tasso di risposta |
| Descrizione breve | testo (opz.) | Contesto per il report |
| Path relativo Obsidian | testo | Pre-compilato da `{codice}_{cliente}_{progetto}`, modificabile |
| Finestra di raccolta | ore | Default: 24h dopo la data evento |

Funzionalità lista:
- Filtri per tipo, cliente, anno, stato (attivo / scaduto / archiviato)
- Quick stats in lista: risposte ricevute, NPS medio, CSAT medio
- Modifica, archiviazione, eliminazione progetto

#### QR Code

- Generato automaticamente alla creazione del progetto
- URL embedded: `https://{BASE_URL}/f/{projectId}`
- Visualizzazione modale fullscreen per proiezione durante l'evento
- Download PNG alta risoluzione (adatto alla stampa)
- Label sotto il QR con nome del progetto

#### Dashboard

- Lista progetti recenti con statistiche sintetiche
- Grafico NPS nel tempo tra tutti i progetti
- Filtri per tipologia e periodo

---

### 5.2 Tipologie Progetto

```
WORKSHOP_FACILITAZIONE   Workshop da mezza giornata a 3 giorni (LSP, DT, Liberating Structures)
CORSO_MULTISESSIONE      Programmi 3–6 mesi, cohort multiple
CHANGE_MANAGEMENT        PMO, interventi di trasformazione strategica
MENTORING_COACHING       Individuale o team, on-demand
FORMAZIONE_SPECIFICA     Training tematici (AI literacy, bias di genere, operazionale, lingue)
```

Il tipo progetto influenza i **placeholder adattativi** nelle domande Rose/Thorn/Bud del form (vedi §5.3).

---

### 5.3 Form Pubblico (PWA)

#### Accesso e guardie

- URL: `/f/{projectId}`
- Progetto **scaduto** (finestra 24h superata): schermata di chiusura con messaggio di ringraziamento
- Progetto **inesistente**: 404 gentile
- **Già risposto** dallo stesso device: schermata di conferma (flag in localStorage, non richiede login)

#### Struttura multi-step (mobile-first)

---

**Step 1 — Benvenuto**

- Nome del progetto e cliente
- Messaggio: *"Grazie per aver partecipato a [nome]. Ci vogliono circa 5 minuti e il tuo contributo è prezioso."*
- CTA: "Inizia"

---

**Step 2 — NPS**

*"Con quale probabilità consiglieresti questa esperienza a un collega o partner?"*

- Slider 0–10
- Etichette: "Per niente probabile" (0) / "Estremamente probabile" (10)
- Indicatore numerico del valore selezionato

---

**Step 3 — CSAT**

*"Come valuti complessivamente questa esperienza?"*

- 5 stelle interattive (touch-friendly)

---

**Step 4 — 🌹 Rose**

Domanda fissa: *"Cosa ha funzionato bene?"*

Placeholder adattivo per tipologia:

| Tipo | Placeholder |
|------|-------------|
| Workshop/Facilitazione | "Un momento, un esercizio, un insight che ti ha colpito…" |
| Corso multi-sessione | "Un modulo, un argomento, un metodo che hai trovato utile…" |
| Change Management | "Un approccio o un momento di svolta che ha fatto la differenza…" |
| Mentoring/Coaching | "Un insight, una sfida superata, qualcosa che hai acquisito…" |
| Formazione specifica | "Cosa porterai nella tua pratica quotidiana?" |

Campo textarea, **obbligatorio**.

---

**Step 5 — 🌵 Thorn**

Domanda fissa: *"Cosa è stato difficile o non ha soddisfatto le tue aspettative?"*

Placeholder adattivo analogo per tipologia (es. Workshop: "Un momento in cui hai perso il filo, un esercizio che non ha funzionato…").

Campo textarea, **obbligatorio**.

---

**Step 6 — 🌱 Bud**

Domanda fissa: *"Cosa potrebbe crescere da questa esperienza?"*

Placeholder: *"Idee, sviluppi futuri, applicazioni pratiche nel tuo contesto…"*

Campo textarea, **obbligatorio**.

---

**Step 7 — Approfondimento (CONDIZIONALE)**

Appare **solo se**: NPS ≤ 6 **oppure** CSAT ≤ 2.

Titolo: *"Grazie per la tua onestà — il tuo feedback è il più prezioso."*

Domanda: *"Cosa avremmo potuto fare diversamente?"*

Campo textarea, **opzionale**.

---

**Step 8 — Identità**

*"Vuoi lasciare il tuo nome? È completamente opzionale."*

- Campo testo nome (opzionale)
- Nota: *"La tua risposta verrà registrata in ogni caso"*

---

**Step 9 — Ringraziamento**

- Messaggio di conferma personalizzato
- Nessun pulsante per reinviare (flag localStorage impostato)

---

#### Comportamento PWA

- Manifest per installazione su homescreen (iOS e Android)
- Service worker con cache del form: funziona con connessione instabile
- Risposte in coda offline via IndexedDB: inviate automaticamente al ripristino della rete
- Nessuna dipendenza da risorse esterne nel critical path

---

### 5.4 Report `.md`

#### Generazione

- Dalla vista dettaglio progetto in admin panel
- Pulsante: *"Genera e scarica report"*
- Nome file generato: `{codice_progetto}_feedback_{YYYY-MM-DD}.md`
- Destinazione: download browser → l'utente sposta il file nella cartella Obsidian del progetto

#### Struttura del file generato

```markdown
---
tipo: feedback-report
progetto: p-25-046
nome: Governance Ambrosiaterrae
cliente: Quid Life
tipo_progetto: workshop_facilitazione
data_evento: 2026-06-20
data_report: 2026-06-25
partecipanti_attesi: 18
risposte: 12
nps: 72
csat: 4.2
tags: [feedback, workshop, facilitazione, quid-life]
---

# Report Feedback — Governance Ambrosiaterrae

**Generato**: 25 giugno 2026  
**Partecipanti attesi**: 18 | **Risposte**: 12 (67%)

---

## Metriche aggregate

| Metrica | Valore |
|---------|--------|
| NPS     | 72     |
| CSAT    | 4.2 / 5 |

### Distribuzione NPS
- 🟢 Promotori (9–10): 8 · 67%
- 🟡 Passivi (7–8): 2 · 17%
- 🔴 Detrattori (0–6): 2 · 17%

---

## 🌹 Rose — Cosa ha funzionato

> "Il metodo LEGO ha rotto il ghiaccio immediatamente."

> "La facilitazione aveva un ritmo perfetto."

---

## 🌵 Thorn — Cosa è stato difficile

> "Il tempo per la parte finale era insufficiente."

---

## 🌱 Bud — Semi e sviluppi

> "Sarebbe interessante portare questo approccio al board."

---

## Risposte individuali

### #1 — Anonima · NPS 9 · CSAT ⭐⭐⭐⭐⭐

🌹 ...
🌵 ...
🌱 ...

### #2 — Marco Rossi · NPS 6 · CSAT ⭐⭐⭐

🌹 ...
🌵 ...
🌱 ...
💬 Approfondimento: ...
```

Il frontmatter YAML è compatibile con Obsidian Dataview per query aggregate tra progetti.

---

## 6. Architettura tecnica

### Stack

| Layer | Tecnologia | Motivazione |
|-------|-----------|-------------|
| Framework | Next.js 15 (App Router, TypeScript strict) | Full-stack, SSR, ottimo supporto PWA |
| Database | SQLite + Drizzle ORM | File-based, zero servizi esterni, backup = `cp` |
| Styling | Tailwind CSS v4 + shadcn/ui | Mobile-first, componenti accessibili |
| QR Code | `qrcode.react` + `qrcode` (server) | Rendering React + generazione PNG |
| PWA | Service worker custom | Cache form, coda offline IndexedDB |
| Auth | `iron-session` | Sessione server-side, no dipendenze OAuth |
| Deploy | Docker Compose (node:alpine) | Self-hosted VPS |
| Reverse proxy | Nginx + Let's Encrypt | HTTPS obbligatorio per PWA |

### Topologia di deployment

```
Internet ──► Nginx (443, SSL/TLS)
               └──► Next.js container (:3000)
                      └── SQLite file (volume Docker persistente: ./data/)
```

**Nota critica**: il `NEXT_PUBLIC_BASE_URL` è embedded in ogni QR code al momento della creazione del progetto. Cambiare dominio invalida tutti i QR esistenti.

---

## 7. Modello dati

### `projects`

```
id                      TEXT PRIMARY KEY (ulid)
code                    TEXT NOT NULL              -- "p-25-046"
name                    TEXT NOT NULL
client                  TEXT NOT NULL
type                    TEXT NOT NULL              -- enum tipologia
description             TEXT
event_date              TEXT                       -- ISO 8601
expected_participants   INTEGER
obsidian_path           TEXT                       -- path relativo nel vault
response_window_hours   INTEGER DEFAULT 24
created_at              TEXT NOT NULL
closed_at               TEXT                       -- null se ancora aperto
is_active               INTEGER DEFAULT 1
```

### `responses`

```
id                      TEXT PRIMARY KEY (ulid)
project_id              TEXT NOT NULL REFERENCES projects(id)
nps_score               INTEGER NOT NULL           -- 0-10
csat_score              INTEGER NOT NULL           -- 1-5
rose                    TEXT NOT NULL
thorn                   TEXT NOT NULL
bud                     TEXT NOT NULL
conditional_detail      TEXT                       -- null se non mostrato
respondent_name         TEXT                       -- null se anonimo
is_anonymous            INTEGER DEFAULT 0
submitted_at            TEXT NOT NULL
device_hash             TEXT                       -- hash anonimizzato per dedup
```

---

## 8. Requisiti non funzionali

- Form carica in < 2s su 4G (bundle leggero, nessuna dipendenza pesante)
- Completabile in ≤ 5 minuti
- PWA installabile su iOS Safari e Android Chrome
- HTTPS obbligatorio (requisito service worker)
- Admin panel protetto da autenticazione (username + password)
- Zero cookie di tracking, zero dati condivisi con terze parti
- Backup database: singolo `cp ./data/feedback.db ./backup/`
- Lingua interfaccia: italiano (form pubblico e admin)

---

## 9. Scope

### MVP — v1.0

- [ ] CRUD progetti con QR generation
- [ ] Form pubblico multi-step (Rose/Thorn/Bud + NPS + CSAT)
- [ ] Logica condizionale step 7 (score basso)
- [ ] Placeholder adattativi per tipologia progetto
- [ ] Finestra temporale di raccolta (auto-chiusura dopo 24h)
- [ ] PWA con service worker + coda offline
- [ ] Report `.md` scaricabile con frontmatter Obsidian
- [ ] Admin panel: lista progetti, dettaglio, statistiche aggregate
- [ ] Auth semplice (username + password hashata)
- [ ] Docker Compose per deploy VPS

### Backlog v2.0

- Benchmark NPS/CSAT nel tempo (grafici tra progetti)
- Statistiche aggregate per cliente
- Template domande personalizzabili per progetto
- Export CSV risposte
- Multi-lingua (EN, FR, ES)
- QR con logo sovrapposto
- Notifica email/webhook al ricevimento risposte
- Dataview snippet pre-compilati per query Obsidian

---

## 10. Integrazioni

### Obsidian
- **Metodo**: download manuale del file `.md` dall'admin panel
- **Path vault**: `/Users/jacoposabbacapetta/Library/Mobile Documents/iCloud~md~obsidian/Documents/ZettelKasten/`
- **Convenzione naming**: `{codice_progetto}_feedback_{YYYY-MM-DD}.md`
- **Compatibilità**: frontmatter YAML compatibile con Obsidian Dataview

### VPS / Docker
- Dominio HTTPS necessario prima dell'avvio (i QR embedding il BASE_URL)
- Volume persistente per `./data/` (SQLite + eventuali asset)
- Nginx config inclusa nel repository

---

*Fine documento PRD v1.0*
