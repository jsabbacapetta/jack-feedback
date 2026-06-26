'use client'

import { useEffect } from 'react'

export default function ServiceWorkerRegistrar() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }

    function triggerSync() {
      if (!('serviceWorker' in navigator)) return
      navigator.serviceWorker.ready.then((reg) => {
        // Background Sync API — not in all TS DOM libs
        const syncManager = (reg as unknown as { sync?: { register: (tag: string) => Promise<void> } }).sync
        syncManager?.register('sync-responses').catch(() => {})
      })
    }

    window.addEventListener('online', triggerSync)
    return () => window.removeEventListener('online', triggerSync)
  }, [])

  return null
}
