const CACHE = 'lifemakers-v3'
const OFFLINE_URL = '/offline'
const PRECACHE_URLS = [OFFLINE_URL, '/icons/icon-192.png', '/logo.png']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE_URLS))
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return // skips Supabase API, WhatsApp, etc.
  if (url.pathname.startsWith('/admin') || url.pathname.startsWith('/api')) return

  // Pages: network first, fall back to cached page, then offline page
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone()
            caches.open(CACHE).then((cache) => cache.put(request, copy))
          }
          return res
        })
        .catch(async () => {
          const cachedPage = await caches.match(request)
          if (cachedPage) return cachedPage
          const offlinePage = await caches.match(OFFLINE_URL)
          return (
            offlinePage ||
            new Response('لا يوجد اتصال بالانترنت', {
              status: 503,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            })
          )
        })
    )
    return
  }

  // Static files & Next.js optimized images: serve from cache, refresh in background
  if (
    url.pathname.startsWith('/_next/static') ||
    url.pathname.startsWith('/_next/image') ||
    /\.(png|jpg|jpeg|svg|webp|ico|woff2)$/.test(url.pathname)
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const network = fetch(request)
          .then((res) => {
            if (res && res.ok) {
              const copy = res.clone()
              caches.open(CACHE).then((cache) => cache.put(request, copy))
            }
            return res
          })
          .catch(() => cached || Response.error())

        return cached || network
      })
    )
  }
})
