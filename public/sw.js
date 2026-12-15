// Shows reminders (see lib/notifications.ts) and keeps a copy of the site, so
// that it still works when the connection is lost.

// Filled in by scripts/offline.ts after a build.
const version = ''
const files = []

self.addEventListener('install', (event) => {
  self.skipWaiting()
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version)
      // A file that fails is only missing offline: reminders still need the worker.
      await Promise.allSettled(files.map((file) => cache.add(file)))
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) if (name !== version) await caches.delete(name)
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const { origin, pathname } = new URL(request.url)
  if (request.method !== 'GET' || origin !== self.location.origin) return
  event.respondWith(
    fetch(request).catch(async (error) => {
      const copy = await caches.match(pathname)
      if (!copy) throw error
      return copy
    }),
  )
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
