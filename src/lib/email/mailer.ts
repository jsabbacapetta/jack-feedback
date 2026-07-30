import nodemailer, { type Transporter } from 'nodemailer'
import { PROJECT_TYPE_LABELS } from '@/lib/constants'
import type { Project, Response } from '@/types'

// SMTP config is read from the environment (Mailcow su VPS). Se mancano host o
// destinatario la notifica viene saltata silenziosamente, così l'app continua a
// funzionare anche in locale senza configurazione email.
const SMTP_HOST = process.env.SMTP_HOST
const SMTP_PORT = Number(process.env.SMTP_PORT ?? '587')
const SMTP_USER = process.env.SMTP_USER
const SMTP_PASS = process.env.SMTP_PASS
// secure=true per porta 465 (SSL implicito), false per 587 (STARTTLS).
const SMTP_SECURE = process.env.SMTP_SECURE
  ? process.env.SMTP_SECURE === 'true'
  : SMTP_PORT === 465
const SMTP_FROM = process.env.SMTP_FROM ?? SMTP_USER
const NOTIFICATION_EMAIL =
  process.env.NOTIFICATION_EMAIL ?? 'j.sabbacapetta@gmail.com'

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'

let transporter: Transporter | null = null

function getTransporter(): Transporter | null {
  if (!SMTP_HOST) return null
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_SECURE,
      auth: SMTP_USER && SMTP_PASS ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    })
  }
  return transporter
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function buildHtml(project: Project, response: Response): string {
  const identity =
    response.name || response.email
      ? [response.name, response.email].filter((v): v is string => Boolean(v)).map(escapeHtml).join(' · ')
      : '<em>Anonimo</em>'

  const row = (label: string, value: string) => `
    <tr>
      <td style="padding:8px 12px;font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:#6b7280;vertical-align:top;white-space:nowrap;">${label}</td>
      <td style="padding:8px 12px;font-size:14px;color:#111827;">${value}</td>
    </tr>`

  const deepDiveRow = response.deepDive
    ? row('Approfondimento', escapeHtml(response.deepDive).replace(/\n/g, '<br>'))
    : ''

  return `<!doctype html>
<html lang="it">
<body style="margin:0;background:#f3f4f6;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
  <div style="max-width:640px;margin:0 auto;padding:24px;">
    <div style="background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
      <div style="padding:20px 24px;border-bottom:1px solid #e5e7eb;">
        <p style="margin:0;font-size:13px;color:#6b7280;">Nuovo feedback ricevuto</p>
        <h1 style="margin:4px 0 0;font-size:18px;color:#111827;font-weight:600;">${escapeHtml(project.name)}</h1>
        <p style="margin:4px 0 0;font-size:13px;color:#6b7280;">
          ${escapeHtml(PROJECT_TYPE_LABELS[project.type])} · ${escapeHtml(project.code)}
        </p>
      </div>
      <table style="width:100%;border-collapse:collapse;">
        ${row('NPS', `<strong>${response.npsScore}</strong> / 10`)}
        ${row('CSAT', `<strong>${response.csatScore}</strong> / 5`)}
        ${row('Rosa', escapeHtml(response.rose).replace(/\n/g, '<br>'))}
        ${row('Spina', escapeHtml(response.thorn).replace(/\n/g, '<br>'))}
        ${row('Germoglio', escapeHtml(response.bud).replace(/\n/g, '<br>'))}
        ${deepDiveRow}
        ${row('Da', identity)}
      </table>
      <div style="padding:16px 24px;border-top:1px solid #e5e7eb;">
        <a href="${BASE_URL}/projects/${project.id}" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;font-size:14px;padding:10px 16px;border-radius:8px;">
          Apri il progetto
        </a>
      </div>
    </div>
  </div>
</body>
</html>`
}

function buildText(project: Project, response: Response): string {
  const identity =
    response.name || response.email
      ? [response.name, response.email].filter((v): v is string => Boolean(v)).join(' · ')
      : 'Anonimo'

  return [
    `Nuovo feedback — ${project.name} (${PROJECT_TYPE_LABELS[project.type]}, ${project.code})`,
    '',
    `NPS: ${response.npsScore}/10`,
    `CSAT: ${response.csatScore}/5`,
    `Rosa: ${response.rose}`,
    `Spina: ${response.thorn}`,
    `Germoglio: ${response.bud}`,
    response.deepDive ? `Approfondimento: ${response.deepDive}` : null,
    `Da: ${identity}`,
    '',
    `Apri il progetto: ${BASE_URL}/projects/${project.id}`,
  ]
    .filter((line) => line !== null)
    .join('\n')
}

/**
 * Invia la notifica email per un nuovo feedback. No-op se l'SMTP non è
 * configurato. Non lancia mai: gli errori vengono loggati e ingoiati, così
 * l'invio del feedback non viene mai compromesso da un problema email.
 */
export async function sendNewFeedbackNotification(
  project: Project,
  response: Response,
): Promise<void> {
  const tx = getTransporter()
  if (!tx) {
    console.warn('[email] SMTP non configurato (SMTP_HOST mancante): notifica saltata')
    return
  }
  if (!SMTP_FROM) {
    console.warn('[email] SMTP_FROM/SMTP_USER mancante: notifica saltata')
    return
  }

  try {
    await tx.sendMail({
      from: SMTP_FROM,
      to: NOTIFICATION_EMAIL,
      replyTo: response.email ?? undefined,
      subject: `Nuovo feedback — ${project.name} (NPS ${response.npsScore})`,
      text: buildText(project, response),
      html: buildHtml(project, response),
    })
  } catch (err) {
    console.error('[email] Invio notifica fallito:', err)
  }
}
