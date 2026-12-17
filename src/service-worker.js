// Vite adds the version and asset list to the production worker.
const prefix = 'nuestro-adviento-de-amor-'
const cacheName = prefix + version
const paths = new Set(assets)

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    await cache.addAll(assets.map((url) => new Request(url, { cache: 'no-cache' })))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    const obsolete = names.filter((name) => name.startsWith(prefix) && name !== cacheName)
    await Promise.all(obsolete.map((name) => caches.delete(name)))
    await self.clients.claim()
  })())
})

// Safari and Chromium request audio in byte ranges, including when seeking offline.
async function audioRange(response, range) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(range)
  if (!match || (!match[1] && !match[2])) return response
  const audio = await response.blob()
  const start = match[1] ? Number(match[1]) : Math.max(0, audio.size - Number(match[2]))
  const end = match[1] && match[2] ? Math.min(Number(match[2]), audio.size - 1) : audio.size - 1
  if (start > end) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${audio.size}` } })
  }
  return new Response(audio.slice(start, end + 1, audio.type), {
    status: 206,
    headers: {
      'Accept-Ranges': 'bytes',
      'Content-Range': `bytes ${start}-${end}/${audio.size}`,
      'Content-Length': String(end - start + 1),
      'Content-Type': audio.type,
    },
  })
}

async function cachedAsset(request) {
  const response = await caches.match(request.url, { cacheName })
  if (!response) return fetch(request)
  const range = request.headers.get('Range')
  if (range && response.headers.get('Content-Type')?.startsWith('audio/')) {
    return audioRange(response, range)
  }
  return response
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  if (request.mode === 'navigate' && (url.pathname === '/' || url.pathname === '/index.html')) {
    event.respondWith(fetch(request).catch(() => caches.match('/', { cacheName })))
  } else if (!url.search && paths.has(url.pathname)) {
    event.respondWith(cachedAsset(request))
  }
})
