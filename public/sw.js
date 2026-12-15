// Shows reminders (see lib/notifications.ts) and keeps a copy of the site, so
// that it still works when the connection is lost.

// Filled in by scripts/offline.ts after a build.
const version = ''
const files = []

/** Fetches the files still missing. The previous version's copy is only dropped once this one is complete. */
let filling = null
let complete = false
const fill = () =>
  (filling ??= (async () => {
    if (complete) return
    const cache = await caches.open(version)
    const kept = new Set((await cache.keys()).map(({ url }) => new URL(url).pathname))
    const missing = files.filter((file) => !kept.has(file))
    const results = await Promise.allSettled(missing.map((file) => cache.add(file)))
    if (results.some(({ status }) => status === 'rejected')) return
    for (const name of await caches.keys()) if (name !== version) await caches.delete(name)
    complete = true
  })()
    .catch(console.warn)
    .finally(() => (filling = null)))

self.addEventListener('install', (event) => {
  self.skipWaiting()
  // Succeeds even when files are missing: reminders still need the worker.
  event.waitUntil(fill())
})
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

/** The network's answer, or the kept copy when it fails or takes too long. */
async function respond(request, pathname) {
  // Looks in the oldest version first, which is the complete one.
  const copy = () => caches.match(pathname)
  // These never change: their names do.
  if (pathname.startsWith('/_next/static/')) return (await copy()) ?? fetch(request)
  const network = fetch(request)
  const late = new Promise((resolve) => setTimeout(resolve, 5000)).then(copy).then((kept) => kept ?? network)
  late.catch(() => {})
  try {
    return await Promise.race([network, late])
  } catch (error) {
    const kept = await copy()
    if (!kept) throw error
    return kept
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  const { origin, pathname } = new URL(request.url)
  if (request.method !== 'GET' || origin !== self.location.origin) return
  event.respondWith(respond(request, pathname))
  // Completes the copy after an install on a bad connection.
  if (request.mode === 'navigate' && !complete) event.waitUntil(fill())
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const prayerId = event.notification.data
  event.waitUntil(
    (async () => {
      const [page] = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      if (!page) return self.clients.openWindow(prayerId ? `/prayers/${prayerId}` : '/')
      await page.focus()
      if (prayerId) page.postMessage({ openPrayer: prayerId }) // oxlint-disable-line unicorn/require-post-message-target-origin
    })(),
  )
})
