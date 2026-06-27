'use client'

import { QRCodeSVG } from 'qrcode.react'
import { Download, Printer } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function PublicQR({
  url,
  code,
}: {
  url: string
  code: string
}) {
  return (
    <div className="space-y-6">
      <div className="flex justify-center">
        <div className="p-6 bg-white rounded-2xl border shadow-sm print:border-0 print:shadow-none">
          <QRCodeSVG value={url} size={260} className="h-auto w-[min(70vw,320px)]" />
        </div>
      </div>

      <p className="text-center text-xs text-muted-foreground break-all font-mono px-4">
        {url}
      </p>

      <div className="flex flex-wrap justify-center gap-2 print:hidden">
        <a
          href={`/api/qr/${code}`}
          className={cn(buttonVariants({ size: 'sm' }))}
        >
          <Download className="w-4 h-4 mr-1" />
          Scarica PNG
        </a>
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer className="w-4 h-4 mr-1" />
          Stampa
        </Button>
      </div>
    </div>
  )
}
