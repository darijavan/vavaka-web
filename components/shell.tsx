'use client'

import Link from 'next/link'
import { usePathname, useRouter, useSelectedLayoutSegment } from 'next/navigation'
import { type ReactNode, useEffect, useLayoutEffect } from 'react'
import { copy } from '@/lib/copy'
import { loadPrayers } from '@/lib/dataset-client'
import { startMaterial } from '@/lib/material'
import {
  arrive,
  arrived,
  isReaderPath,
  onSplitChange,
  openPrayerId,
  rememberScroll,
  restoreScroll,
  saveVisit,
  selectTab,
  setRouter,
  tabOf,
  tabRoots,
} from '@/lib/navigation'
import { startReminders, startWorker } from '@/lib/notifications'
import { masterPaneWidth, readerFont, readerFontSize, saveSetting, themeMode } from '@/lib/storage'
import { Icon, type IconName } from './icon'
import { PaneReader } from './pane-reader'
import { Snackbar } from './snackbar'

/**
 * Everything around the pages: the tab bar and, in wide windows, the reader
 * pane beside them. Prayer pages stand alone.
 */
export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname()
  // Not from the path, which the static 404 page doesn't know.
  const segment = useSelectedLayoutSegment()
  const standalone = segment === 'prayers' || segment === '/_not-found'
  const router = useRouter()
  setRouter(router)

  useLayoutEffect(arrived, [path])
  useEffect(startMaterial, [])
  useEffect(() => startReminders((id) => router.push(`/prayers/${id}`)), [router])
  useEffect(() => {
    // After the page itself: search and the reader pane need every prayer.
    const timer = setTimeout(() => {
      void loadPrayers()
      void startWorker()
    }, 500)
    document.addEventListener('scroll', rememberScroll, { capture: true, passive: true })
    // Phones close hidden tabs without the second event.
    document.addEventListener('visibilitychange', saveVisit)
    window.addEventListener('pagehide', saveVisit)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', saveVisit)
      window.removeEventListener('pagehide', saveVisit)
      document.removeEventListener('scroll', rememberScroll, { capture: true })
    }
  }, [])

  return (
    <>
      <SettingsSync />
      <div className={standalone ? 'app standalone' : 'app'}>
        <Arrival path={path} />
        <div className="list-pane">
          <main>{children}</main>
          {!standalone && <TabBar current={tabOf(path)} />}
        </div>
        {!standalone && <PaneReader />}
        {!standalone && <Divider />}
      </div>
      <Snackbar />
    </>
  )
}

/** Rendered before the page, so its layout effects run first. */
function Arrival({ path }: { path: string }) {
  const prayerId = openPrayerId.use()
  useLayoutEffect(() => {
    const inAddress = new URLSearchParams(location.search).get('prayer')
    // Only the first address opens a prayer: after that the open one decides,
    // as tabs come back with the address they were left at.
    if (firstAddress && inAddress && !isReaderPath(path)) openPrayerId.set(inAddress)
    firstAddress = false
    arrive(path)
  }, [path])

  // Opening a prayer replaces the address rather than adding to the history.
  useEffect(() => {
    document.documentElement.toggleAttribute('data-reading', prayerId !== null)
    const url = new URL(location.href)
    if (isReaderPath(path) || url.searchParams.get('prayer') === prayerId) return
    if (prayerId) url.searchParams.set('prayer', prayerId)
    else url.searchParams.delete('prayer')
    window.history.replaceState(null, '', url)
  }, [path, prayerId])

  // The page scrolls in another element when the window crosses the split size.
  useEffect(() => onSplitChange(() => restoreScroll()), [])
  return null
}
let firstAddress = true

function SettingsSync() {
  const theme = themeMode.use()
  const size = readerFontSize.use()
  const font = readerFont.use()
  const width = masterPaneWidth.use()
  useEffect(() => {
    if (theme) window.applyTheme(theme)
  }, [theme])
  useEffect(() => {
    if (size) document.documentElement.style.setProperty('--reader-size', String(size))
  }, [size])
  useEffect(() => {
    if (font) document.documentElement.dataset.readerFont = font
  }, [font])
  useEffect(() => {
    if (width) document.documentElement.style.setProperty('--dragged-width', `${width}px`)
    else document.documentElement.style.removeProperty('--dragged-width')
  }, [width])
  return null
}

const tabs: { label: string; icon: IconName }[] = [
  { label: 'Vavaka', icon: 'book' },
  { label: copy.favorites, icon: 'starBorder' },
  { label: copy.recent, icon: 'schedule' },
  { label: copy.reminders, icon: 'bell' },
]

const TabBar = ({ current }: { current: number }) => (
  <div className="tab-bar-area">
    <nav className="tab-bar">
      <div className="tab-highlight" style={{ transform: `translateX(${current * 100}%)` }} />
      {tabs.map(({ label, icon }, index) => (
        <Link
          key={label}
          href={tabRoots[index]!}
          className="tab ink"
          data-tip-if-cut={label}
          aria-current={index === current ? 'page' : undefined}
          onNavigate={(event) => {
            event.preventDefault()
            selectTab(index)
          }}
        >
          <Icon name={icon} />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  </div>
)

/** Between the panes. Desktop users can drag it, and double-click it for the automatic width. */
const Divider = () => (
  <div
    className="divider"
    aria-hidden="true"
    // Otherwise the browser drags a link or selects text.
    onMouseDown={(event) => event.preventDefault()}
    onPointerDown={(event) => {
      if (event.button !== 0) return
      const handle = event.currentTarget
      handle.setPointerCapture(event.pointerId)
      const start = event.clientX
      const startWidth = handle.getBoundingClientRect().left + 1
      const move = (e: PointerEvent) => masterPaneWidth.show(clampPane(startWidth + e.clientX - start))
      const stop = () => {
        handle.removeEventListener('pointermove', move)
        const width = masterPaneWidth.get()
        if (width !== null) saveSetting(masterPaneWidth, width)
      }
      handle.addEventListener('pointermove', move)
      handle.addEventListener('lostpointercapture', stop, { once: true })
    }}
    onDoubleClick={() => saveSetting(masterPaneWidth, null)}
  />
)

const clampPane = (width: number) => Math.max(320, Math.min(innerWidth / 2, width))
