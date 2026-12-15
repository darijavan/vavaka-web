// Shows reminders (see lib/notifications.ts); it caches nothing.
self.addEventListener('install', () => self.skipWaiting())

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
