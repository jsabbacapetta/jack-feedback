const CACHE_NAME = 'feedback-v1'
const FORM_CACHE = 'feedback-form-v1'

// Assets to precache for offline form experience
const PRECACHE_URLS = ['/offline.html']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(FORM_CACHE).then((cache) => cache.addAll(PRECACHE_URLS).catch(() => {}))
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== FORM_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)

  // Cache form pages (/f/*) — cache-first for shell, network-first for data
  if (url.pathname.startsWith('/f/')) {
    event.respondWith(
      caches.open(FORM_CACHE).then(async (cache) => {
        try {
          const response = await fetch(event.request)
          cache.put(event.request, response.clone())
          return response
        } catch {
          const cached = await cache.match(event.request)
          return cached ?? fetch(event.request)
        }
      })
    )
    return
  }

  // API responses go directly to network
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(fetch(event.request))
    return
  }

  // Static assets — cache-first
  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.svg') ||
    url.pathname.endsWith('.ico')
  ) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(event.request)
        if (cached) return cached
        const response = await fetch(event.request)
        cache.put(event.request, response.clone())
        return response
      })
    )
  }
})

// Sync pending offline responses when back online
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-responses') {
    event.waitUntil(syncPendingResponses())
  }
})

async function syncPendingResponses() {
  return new Promise((resolve) => {
    const req = indexedDB.open('feedback_offline', 1)
    req.onsuccess = async () => {
      const db = req.result
      if (!db.objectStoreNames.contains('pending')) return resolve(undefined)

      const tx = db.transaction('pending', 'readwrite')
      const store = tx.objectStore('pending')
      const all = store.getAll()

      all.onsuccess = async () => {
        const records = all.result
        for (const record of records) {
          try {
            const res = await fetch('/api/responses', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(record),
            })
            if (res.ok) {
              store.delete(record.id)
            }
          } catch {
            // Will retry on next sync
          }
        }
        resolve(undefined)
      }
    }
    req.onerror = () => resolve(undefined)
  })
}
