const CACHE_NAME = 'moveit-crm-v2'

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  const reqUrl = new URL(event.request.url)
  // Never intercept cross-origin APIs (Supabase, Nominatim, OSRM, Google Maps)
  if (reqUrl.origin !== self.location.origin) return

  event.respondWith(
    fetch(event.request).catch(async () => {
      const cached = await caches.match(event.request)
      return cached || new Response('', { status: 503, statusText: 'Offline' })
    })
  )
})

