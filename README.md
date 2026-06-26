# Feedback Collector

PWA self-hosted per raccogliere feedback strutturati da workshop, corsi e facilitazioni. Genera un QR code per ogni progetto; i partecipanti compilano un form Rose/Thorn/Bud + NPS/CSAT direttamente dal telefono. I report vengono esportati come file `.md` compatibili con Obsidian.

## Stack

- **Next.js 16** (App Router, TypeScript, Tailwind v4)
- **SQLite + Drizzle ORM** (`better-sqlite3`)
- **shadcn/ui** (base-ui)
- **iron-session** per l'autenticazione admin
- **PWA** con service worker + coda IndexedDB per offline

## Funzionalità

- **Admin panel**: login, lista progetti, creazione/modifica, dettaglio con QR e statistiche live (NPS, CSAT, NPS Index)
- **Form pubblico** multi-step: Welcome → Rose → Thorn → Bud → NPS (0–10) → CSAT (1–5) → [Approfondimento se NPS≤6 o CSAT≤2] → Grazie
- **QR Code** generato automaticamente per ogni progetto
- **Report `.md`** con frontmatter YAML per Obsidian — download diretto dall'admin
- **Offline-first**: il form funziona senza rete, le risposte vengono sincronizzate al ripristino della connessione

## Setup locale

```bash
# 1. Installa dipendenze
npm install

# 2. Crea .env.local (vedi .env.local.example)
cp .env.local.example .env.local
# Edita SESSION_SECRET, ADMIN_USERNAME, ADMIN_PASSWORD_HASH

# Genera hash bcrypt per la password (IMPORTANTE: escapa i $ con \$ nel .env.local)
node -e "require('bcryptjs').hash('la-tua-password', 10).then(console.log)"

# 3. Crea e migra il DB
npm run db:generate
npm run db:migrate

# 4. Avvia il dev server
npm run dev
```

Apri [http://localhost:3000](http://localhost:3000) — verrà reindirizzato a `/dashboard` (richiede login).

## Variabili d'ambiente

| Variabile | Descrizione |
|-----------|-------------|
| `ADMIN_USERNAME` | Username admin |
| `ADMIN_PASSWORD_HASH` | Hash bcrypt della password (usa `\$` per escapare `$`) |
| `SESSION_SECRET` | Stringa random ≥ 32 caratteri per iron-session |
| `NEXT_PUBLIC_BASE_URL` | URL pubblico dell'app (usato per generare i QR) |
| `DATABASE_PATH` | Path del file SQLite (default: `./data/feedback.db`) |

## Script disponibili

```bash
npm run dev          # Dev server
npm run build        # Build produzione
npm run db:generate  # Genera migrazioni Drizzle
npm run db:migrate   # Applica migrazioni
npm run db:studio    # Drizzle Studio (GUI DB)
```

## Struttura directory

```
src/
├── app/
│   ├── (admin)/          # Dashboard, progetti, report
│   ├── (public)/f/[id]/  # Form pubblico per i partecipanti
│   ├── api/              # auth, projects, responses, reports
│   └── login/
├── components/
│   ├── admin/            # AdminNav, ProjectForm, QRDisplay, ...
│   └── form/             # FormOrchestrator, StepRose, StepNPS, ...
├── lib/
│   ├── db/               # Schema Drizzle, queries
│   ├── auth/             # iron-session
│   ├── qr/               # Generatore QR PNG
│   └── report/           # Generatore report .md + template per tipo
└── types/
data/                     # SQLite DB (ignorato da git)
db/migrations/            # Migrazioni SQL generate da Drizzle
public/
├── manifest.json
├── sw.js                 # Service Worker
└── offline.html
```
