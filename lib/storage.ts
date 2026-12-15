'use client'

import { useSyncExternalStore } from 'react'
import { type Reminder, decodeReminder, defaultReminders, encodeReminder, sortReminders } from './reminders'

// Settings live in localStorage under the keys and in the format the Flutter
// web app used (shared_preferences), so its users keep their bookmarks,
// reminders and settings.
const prefix = 'flutter.'

export type Store<T> = {
  get: () => T
  /** Saves first, so a failed save throws and leaves the visible state as it was. */
  set: (value: T) => void
  /** Shows a value without saving it. */
  show: (value: T) => void
  /** Null until the page has hydrated: the static HTML can't know the value. */
  use: () => T | null
}

/**
 * `parse` gets the stored JSON value (undefined when there is none) and returns a valid one;
 * `encode` turns a value back into what is stored.
 */
export function createStore<T>(
  key: string,
  parse: (stored: unknown) => T,
  encode: (value: T) => unknown = (value) => value,
): Store<T> {
  const storageKey = prefix + key
  const listeners = new Set<() => void>()
  let current: { value: T } | null = null

  function read(): T {
    let stored: unknown
    try {
      stored = JSON.parse(localStorage.getItem(storageKey) ?? 'null') ?? undefined
    } catch {
      // Blocked storage or a broken value: start from the default.
    }
    return parse(stored)
  }

  const get = () => (current ??= { value: read() }).value

  function subscribe(listener: () => void) {
    // Another tab changed it; a null key means everything was cleared.
    const onStorage = (event: StorageEvent) => {
      if (event.key !== storageKey && event.key !== null) return
      current = null
      listener()
    }
    listeners.add(listener)
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', onStorage)
    }
  }

  function show(value: T) {
    current = { value }
    for (const listener of listeners) listener()
  }

  return {
    get,
    show,
    set(value) {
      if (value === null) localStorage.removeItem(storageKey)
      else localStorage.setItem(storageKey, JSON.stringify(encode(value)))
      show(value)
    },
    use: () => useSyncExternalStore<T | null>(subscribe, get, () => null),
  }
}

/** For settings, which still apply to this visit when they can't be saved. */
export function saveSetting<T>(store: Store<T>, value: T) {
  try {
    store.set(value)
  } catch {
    store.show(value)
  }
}

const strings = (stored: unknown): string[] =>
  Array.isArray(stored) ? stored.filter((v): v is string => typeof v === 'string') : []

export const bookmarks = createStore('bookmarked_prayer_ids', strings)

export function toggleBookmark(id: string) {
  const ids = bookmarks.get()
  bookmarks.set(ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id].toSorted())
}

const recentLength = 20
export const recentPrayers = createStore('recent_prayer_ids', strings)

export function addRecent(id: string) {
  saveSetting(recentPrayers, [id, ...recentPrayers.get().filter((other) => other !== id)].slice(0, recentLength))
}

// Stored as the app does, one encoded string per reminder.
export const reminders = createStore<Reminder[]>(
  'daily_reminders',
  (v) =>
    v === undefined
      ? defaultReminders
      : sortReminders(strings(v).flatMap((s) => decodeReminder(s) ?? [])),
  (list) => list.map(encodeReminder),
)

export type ThemeMode = 'system' | 'light' | 'dark'
export const themeMode = createStore<ThemeMode>('theme_mode', (v) =>
  v === 'light' || v === 'dark' ? v : 'system',
)

export const fontSizes = { initial: 18, minimum: 14, maximum: 32 }
export const readerFontSize = createStore('prayer_reader_font_size', (v) =>
  typeof v === 'number' && v >= fontSizes.minimum && v <= fontSizes.maximum ? v : fontSizes.initial,
)

export type ReaderFont = 'serif' | 'sans'
export const readerFont = createStore<ReaderFont>('prayer_reader_font', (v) => (v === 'sans' ? v : 'serif'))

/** The list pane width dragged in the split view; null for the automatic one. */
export const masterPaneWidth = createStore<number | null>('master_pane_width', (v) =>
  typeof v === 'number' && Number.isFinite(v) ? v : null,
)
