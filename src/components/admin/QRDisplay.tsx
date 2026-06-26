'use client'

import { QRCodeSVG } from 'qrcode.react'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button'
import { Copy, ExternalLink } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

export default function QRDisplay({ url }: { url: string }) {
  const [copied, setCopied] = useState(false)

  async function copyLink() {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-center p-4 bg-white rounded-lg border">
        <QRCodeSVG value={url} size={160} />
      </div>
      <p className="text-xs text-muted-foreground break-all font-mono">{url}</p>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={copyLink} className="flex-1">
          <Copy className="w-3 h-3 mr-1" />
          {copied ? 'Copiato!' : 'Copia link'}
        </Button>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
        >
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  )
}
