'use client'

import type { useRouter } from 'next/navigation'
import { useSyncExternalStore } from 'react'
import { createSignal } from './signal'

/** How the current page was reached. */
type Arrival = 'load' | 'push' | 'pop' | 'tab' | 'browser'

export const tabRoots = ['/', '/favorites', '/recent', '/reminders'] as const
export const tabOf = (path: string) => Math.max(0, (tabRoots as readonly string[]).indexOf(path))
export const isReaderPath = (path: string) => path.startsWith('/prayers/')

/** The prayer open beside the list in wide windows, kept in the address as ?prayer=. */
export const openPrayerId = createSignal<string | null>(null)

/** The search a prayer was opened from, for the reader to highlight. */
export const searchHighlight = createSignal<{ prayerId: string; query: string } | null>(null)

// The same condition as the split view's media query in app/globals.css.
const splitQuery = '(min-width: 720px) and (min-height: 360px)'
export const isSplit = () => matchMedia(splitQuery).matches
export function onSplitChange(listener: () => void) {
  const query = matchMedia(splitQuery)
  query.addEventListener('change', listener)
  return () => query.removeEventListener('change', listener)
}
export const useSplit = () => useSyncExternalStore(onSplitChange, isSplit, () => false)

let router: ReturnType<typeof useRouter> | null = null
export const setRouter = (next: typeof router) => {
  router = next
}

// The pages visited, as the browser's history has them.
const trail: string[] = []
const scrollPositions = new Map<string, number>()
const tabLocations: string[] = [...tabRoots]
let pending: { arrival: Arrival; replaces?: boolean } | null = null
let settle: (() => void) | null = null

/** For a page's first render, which comes before `arrive`. */
export const arrival = (): Arrival => pending?.arrival ?? (trail.length ? 'browser' : 'load')

/** The element that scrolls the page: the list pane in the split view. */
export const pageScroller = (): Element =>
  (isSplit() && document.querySelector('.app:not(.standalone) > .list-pane')) || document.scrollingElement!

const visitKey = 'visit'

/** Keeps the trail and the scroll positions for after a reload. */
export function saveVisit() {
  // The last scroll event may not have come yet.
  rememberPosition()
  try {
    sessionStorage.setItem(visitKey, JSON.stringify({ trail, scroll: [...scrollPositions] }))
  } catch {
    // Blocked storage: a reload starts afresh.
  }
}

/** WebKit itself only restores the scroll position of pages it loaded. */
function resumeVisit(path: string) {
  const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
  if (entry?.type !== 'reload' && entry?.type !== 'back_forward') return
  try {
    const saved = JSON.parse(sessionStorage.getItem(visitKey)!)
    if (saved.trail.at(-1) !== path) return
    trail.push(...saved.trail.slice(0, -1))
    for (const [page, top] of saved.scroll) scrollPositions.set(page, top)
    if (pageScroller().scrollTop > 0) return
    // Or WebKit returns to the top shortly after the page has loaded. Later
    // visits from other sites need the browser's own way again.
    history.scrollRestoration = 'manual'
    const release = () => setTimeout(() => (history.scrollRestoration = 'auto'), 1000)
    if (document.readyState === 'complete') release()
    else addEventListener('load', release, { once: true })
    restoreScroll()
  } catch {
    // None, or not ours.
  }
}

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Runs a navigation inside a view transition, which app/globals.css animates like the app. */
function transition(kind: 'push' | 'pop', coversTabs: boolean, navigate: () => void) {
  // Nothing to see in a hidden tab, where browsers refuse to animate.
  if (!document.startViewTransition || prefersReducedMotion() || document.hidden) return navigate()
  const root = document.documentElement
  root.dataset.nav = kind
  root.toggleAttribute('data-covers-tabs', coversTabs)
  const running = document.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        // The page is frozen meanwhile: on a slow network, show the new one
        // without an animation once it is there.
        const timeout = setTimeout(() => running.skipTransition(), 400)
        settle = () => {
          clearTimeout(timeout)
          resolve()
        }
        navigate()
      }),
  )
  latest = running
  // Rejects when another navigation takes over.
  running.ready.catch(() => {})
  void running.finished.finally(() => {
    if (latest !== running) return
    delete root.dataset.nav
    root.removeAttribute('data-covers-tabs')
  })
}
let latest: ViewTransition | null = null

export function push(path: string) {
  pending = { arrival: 'push' }
  transition('push', isReaderPath(path), () => {
    router!.push(path, { scroll: false })
  })
}

/**
 * Goes back one level. Through the history when that leads there, so the
 * browser's own back button doesn't return to this page; otherwise, as after
 * a link from elsewhere, `parent` takes this page's place.
 */
export function goBack(parent: string, { anywhere = false } = {}) {
  // Already on the way: a second tap would go back twice.
  if (pending?.arrival === 'pop') return
  const previous = trail.at(-2)
  const inHistory = previous !== undefined && (anywhere || previous === parent)
  pending = { arrival: 'pop', replaces: !inHistory }
  transition('pop', isReaderPath(location.pathname), () => {
    if (inHistory) history.back()
    else router!.replace(parent, { scroll: false })
  })
}

/** Each tab comes back as it was left; choosing the current one returns to its first page. */
export function selectTab(index: number) {
  const path = location.pathname
  if (index === tabOf(path)) {
    if (path !== tabRoots[index]) goBack(tabRoots[index]!)
    return
  }
  pending = { arrival: 'tab' }
  router!.push(tabLocations[index]!, { scroll: false })
}

export function openPrayer(prayerId: string, query = '') {
  searchHighlight.set(query ? { prayerId, query } : null)
  if (isSplit()) openPrayerId.set(prayerId)
  else push(`/prayers/${prayerId}`)
}

/** Called before a new page's own layout effects, which may scroll to a match. */
export function arrive(path: string) {
  if (trail.at(-1) === path && !pending) return
  const how = arrival()
  const replaces = pending?.replaces
  pending = null
  if (how === 'load') resumeVisit(path)
  if (replaces) trail[Math.max(0, trail.length - 1)] = path
  else if ((how === 'pop' || how === 'browser') && trail.at(-2) === path) trail.pop()
  else trail.push(path)
  if (!isReaderPath(path)) tabLocations[tabOf(path)] = path
  // The browser itself scrolls a page it loads.
  if (how !== 'load') restoreScroll(how === 'push' ? 0 : undefined)
}

export function restoreScroll(top = scrollPositions.get(location.pathname) ?? 0) {
  pageScroller().scrollTop = top
}

export function rememberScroll({ target }: Event) {
  const scroller = pageScroller()
  // Not the reader pane, nor the list pane as it stops being one.
  if ((target === document ? document.scrollingElement : target) === scroller) rememberPosition()
}

function rememberPosition() {
  // Scroll events are late: one may still belong to the page just left.
  const path = trail.at(-1)
  if (path === location.pathname) scrollPositions.set(path, pageScroller().scrollTop)
}

/** Called once the new page is laid out, to start its transition. */
export function arrived() {
  settle?.()
  settle = null
}
