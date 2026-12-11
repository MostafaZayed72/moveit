// Server-side geocoding proxy with in-memory cache and rate-limit protection
// Prevents browser CORS & 429 errors from direct Nominatim calls.
const geoCache = new Map<string, { lat: number; lon: number } | null>()
let lastNominatimCallMs = 0

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const q = String(query.q || '').trim()
  if (!q) return { coord: null }

  const key = q.toLowerCase()
  if (geoCache.has(key)) {
    return { coord: geoCache.get(key) || null }
  }

  try {
    // Respect Nominatim 1 req/sec policy
    const now = Date.now()
    const waitMs = Math.max(0, 1100 - (now - lastNominatimCallMs))
    if (waitMs > 0) {
      await new Promise(resolve => setTimeout(resolve, waitMs))
    }
    lastNominatimCallMs = Date.now()

    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`
    const data: any = await $fetch(url, {
      headers: {
        'User-Agent': 'MoveItMaastrichtCRM/1.0 (info@moveitmaastricht.nl)',
        'Accept-Language': 'en'
      }
    })

    if (Array.isArray(data) && data[0]) {
      const coord = { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) }
      geoCache.set(key, coord)
      return { coord }
    }
  } catch {
    // Gracefully return null with 200 so client never gets 429/CORS errors
  }

  geoCache.set(key, null)
  return { coord: null }
})
