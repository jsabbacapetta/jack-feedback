import { NextRequest, NextResponse } from 'next/server'
import { getProjectByCode } from '@/lib/db/queries/projects'
import { generateQRPng } from '@/lib/qr/generator'

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'

// Endpoint pubblico: il QR codifica solo l'URL pubblico del form, nessun dato
// riservato. Permette di scaricare il PNG ad alta risoluzione senza login.
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params
  const project = getProjectByCode(code)
  if (!project) {
    return NextResponse.json({ error: 'Progetto non trovato' }, { status: 404 })
  }

  const url = project.qrUrl ?? `${BASE_URL}/f/${project.id}`
  const png = await generateQRPng(url)

  return new NextResponse(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Content-Disposition': `attachment; filename="qr-${project.code}.png"`,
      'Cache-Control': 'public, max-age=3600',
    },
  })
}
