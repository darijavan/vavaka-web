'use client'

import { copy } from './copy'
import { minutesToCheck, ringsAt } from './reminders'
import { reminders } from './storage'

/** Also keeps a copy of the site for offline use. */
export const startWorker = () => navigator.serviceWorker?.register('/sw.js').catch(console.warn)

/** Asks to notify; must be called from a tap. False where browsers can't, as in an iOS Safari tab. */
export async function requestPermission() {
  if (!('Notification' in window) || !('serviceWorker' in navigator)) return false
  return (await Notification.requestPermission()) === 'granted'
}

/**
 * Shows due reminders while the site is open: browsers can't schedule
 * notifications. Hidden tabs run timers about once a minute, so each check
 * covers every minute since the last one.
 */
export function startReminders(open: (prayerId: string) => void) {
  let last = Date.now()
  async function check() {
    const now = Date.now()
    const due = minutesToCheck(last, now).flatMap((at) => reminders.get().filter((r) => ringsAt(r, at)))
    last = Math.max(last, now)
    if (!due.length || !('Notification' in window) || Notification.permission !== 'granted') return
    const registration = await navigator.serviceWorker.ready
    for (const { label, prayer, hour, minute, days } of due)
      await registration.showNotification(label || copy.reminderTitle, {
        body: prayer?.title || copy.reminderBody,
        icon: '/icons/Icon-192.png',
        lang: 'mg',
        // Several open tabs show it once.
        tag: `${hour}:${minute}:${days}`,
        data: prayer?.id ?? null,
      })
  }
  const timer = setInterval(() => void check().catch(console.error), 20_000)
  // The service worker passes on the prayer of a tapped notification.
  const onMessage = (event: MessageEvent) => {
    if (typeof event.data?.openPrayer === 'string') open(event.data.openPrayer)
  }
  navigator.serviceWorker?.addEventListener('message', onMessage)
  return () => {
    clearInterval(timer)
    navigator.serviceWorker?.removeEventListener('message', onMessage)
  }
}
