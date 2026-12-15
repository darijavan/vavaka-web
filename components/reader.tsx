'use client'

import { type ReactNode, type RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { copy } from '@/lib/copy'
import { goBack, searchHighlight } from '@/lib/navigation'
import { type Prayer, shareText } from '@/lib/prayers'
import { searchPattern } from '@/lib/search'
import { addRecent, fontSizes, readerFont, readerFontSize, saveSetting } from '@/lib/storage'
import { AppBar, BackAction, IconButton, PageTitle } from './app-bar'
import { Icon } from './icon'
import { BookmarkStar, Highlighted } from './prayer-row'
import { showMessage } from './snackbar'
import { TextOptions } from './text-options'

type Placement = {
  /** In the split view's reader pane: no back button, the category as title. */
  embedded?: boolean
  /** Goes back through the history by default. */
  onBack?: () => void
}

export function Reader({
  prayer,
  categoryName,
  embedded = false,
  onBack,
}: { prayer: Prayer; categoryName: string } & Placement) {
  const highlight = searchHighlight.use()
  const pattern = highlight?.prayerId === prayer.id ? searchPattern(highlight.query) : null
  const ref = useRef<HTMLElement>(null)
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null)
  const pinched = usePinch(ref)

  useEffect(() => addRecent(prayer.id), [prayer.id])
  useLayoutEffect(() => {
    // The same search opened again scrolls back to its match.
    if (highlight?.prayerId === prayer.id) revealMatch(ref.current!)
  }, [highlight, prayer.id])
  useSteadyMatch(ref)

  async function share() {
    const data = { text: shareText(prayer) }
    try {
      if (navigator.canShare?.(data)) return await navigator.share(data)
    } catch (error) {
      // Closed without sharing, or still open from an earlier click.
      if (error instanceof DOMException && ['AbortError', 'InvalidStateError'].includes(error.name)) return
    }
    // As the app does in browsers that can't share.
    try {
      location.href = `mailto:?body=${encodeURIComponent(data.text)}`
    } catch {
      showMessage(copy.shareFailed)
    }
  }

  function openMenuFromKeyboard() {
    if (!visibleMatch(ref.current!)) revealMatch(ref.current!)
    const box = visibleMatch(ref.current!)
    if (box) setMenu({ x: box.left, y: box.bottom })
  }

  const { paragraphs, instructions, notes, label, author } = prayer
  const dropCapIndex = prayer.dropCap ? paragraphs.findIndex((_, i) => !instructions.includes(i)) : -1

  return (
    <>
      <AppBar
        startsAtEdge={!embedded}
        className={embedded ? 'reader-bar' : ''}
        actions={
          <>
            <BookmarkStar prayerId={prayer.id} />
            <IconButton icon="share" label={copy.share} className="share" onClick={() => void share()} />
            <TextOptions />
          </>
        }
      >
        {embedded ? (
          <PageTitle className="bar-label">{`Sokajy: ${categoryName}`}</PageTitle>
        ) : (
          <BackAction
            label={categoryName}
            onBack={onBack ?? (() => goBack(`/categories/${prayer.category}`, { anywhere: true }))}
          />
        )}
      </AppBar>
      {/* With matches it is one keyboard stop, whose Enter opens their menu. */}
      {/* oxlint-disable jsx-a11y/no-noninteractive-tabindex, jsx-a11y/no-noninteractive-element-interactions */}
      <article
        ref={ref}
        className="prayer-card"
        aria-label={prayer.label ?? prayer.title}
        tabIndex={pattern ? 0 : undefined}
        onFocus={(event) => {
          if (pattern && event.target === event.currentTarget && event.target.matches(':focus-visible'))
            if (!visibleMatch(event.target)) revealMatch(event.target)
        }}
        onKeyDown={(event) => {
          if (!pattern || event.key !== 'Enter' || event.target !== event.currentTarget) return
          // Or the same key press would choose the menu's item.
          event.preventDefault()
          openMenuFromKeyboard()
        }}
        onClick={(event) => {
          if (event.target instanceof Element && event.target.closest('mark') && !pinched.current)
            setMenu({ x: event.clientX, y: event.clientY })
        }}
      >
        {/* oxlint-enable jsx-a11y/no-noninteractive-tabindex, jsx-a11y/no-noninteractive-element-interactions */}
        {label && (
          <h2 className="prayer-label">
            <Highlighted text={label} pattern={pattern} />
          </h2>
        )}
        {notes && (
          <p className="instruction notes">
            <Highlighted text={notes} pattern={pattern} />
          </p>
        )}
        {paragraphs.map((text, index) =>
          index === dropCapIndex ? (
            <DropCapParagraph key={index} text={text} pattern={pattern} />
          ) : (
            <p key={index} className={instructions.includes(index) ? 'instruction' : undefined}>
              <Highlighted text={text} pattern={pattern} />
            </p>
          ),
        )}
        <p className="attribution">
          — <Highlighted text={author} pattern={pattern} />
        </p>
      </article>
      {menu && <HighlightMenu at={menu} onClosed={() => setMenu(null)} />}
    </>
  )
}

/** A large initial over the first two lines. The real one stays in the text, unseen, to be copied and read. */
function DropCapParagraph({ text, pattern }: { text: string; pattern: RegExp | null }) {
  const initial = [...new Intl.Segmenter('mg').segment(text)][0]?.segment ?? ''
  if (!initial.trim() || initial.length === text.length)
    return (
      <p>
        <Highlighted text={text} pattern={pattern} />
      </p>
    )
  return (
    <p className="with-cap">
      <span className="cap" aria-hidden="true">
        <Highlighted text={text} pattern={pattern} end={initial.length} />
      </span>
      <span className="cap-source">{initial}</span>
      <Highlighted text={text} pattern={pattern} start={initial.length} />
    </p>
  )
}

/** The reader's bar with a message in place of the prayer. */
export const ReaderMessage = ({ embedded = false, onBack, children }: Placement & { children: ReactNode }) => (
  <>
    <AppBar startsAtEdge={!embedded} className={embedded ? 'reader-bar' : ''}>
      {embedded ? <span /> : <BackAction onBack={onBack ?? (() => goBack('/', { anywhere: true }))} />}
    </AppBar>
    {children}
  </>
)

export const MissingPrayer = (placement: Placement) => (
  <ReaderMessage {...placement}>
    <p className="centred">{copy.prayerNotFound}</p>
  </ReaderMessage>
)

function HighlightMenu({ at, onClosed }: { at: { x: number; y: number }; onClosed: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const menu = ref.current!
    const { offsetWidth: width, offsetHeight: height } = menu.firstElementChild as HTMLElement
    // Opens towards the side with more room, within the window.
    const x = at.x > innerWidth - at.x ? at.x - width : at.x
    menu.style.left = `${Math.max(8, Math.min(innerWidth - width - 8, x))}px`
    menu.style.top = `${Math.max(8, Math.min(innerHeight - height - 8, at.y + 12))}px`
    menu.style.setProperty('--width', `${width}px`)
    menu.style.setProperty('--height', `${height}px`)
    menu.showPopover()
    menu.querySelector('button')!.focus({ focusVisible: false } as FocusOptions)
  }, [at])

  return (
    <div
      ref={ref}
      className="menu"
      role="menu"
      popover="auto"
      onToggle={(event) => {
        if (event.newState === 'closed') setTimeout(onClosed, 200)
      }}
    >
      <div className="menu-content">
        <button
          type="button"
          role="menuitem"
          className="menu-item ink"
          onClick={() => {
            ref.current!.hidePopover()
            searchHighlight.set(null)
          }}
        >
          <Icon name="close" />
          {copy.clearHighlight}
        </button>
      </div>
    </div>
  )
}

/** The element that scrolls the prayer: the pane it was opened in, or the page. */
const readerScroller = (card: Element) => card.closest('.reader-pane') ?? document.scrollingElement!

/** A third of the way down, clear of the app bar. */
const matchAlignment = 0.3

function revealMatch(card: Element) {
  const match = card.querySelector('mark')?.getClientRects()[0]
  if (!match) return
  const scroller = readerScroller(card)
  scroller.scrollTop += match.top - (scroller.clientHeight - match.height) * matchAlignment
}

const visibleMatch = (card: Element) => {
  const top = card.parentElement!.querySelector('.app-bar')!.getBoundingClientRect().bottom
  for (const mark of card.querySelectorAll('mark')) {
    const box = mark.getClientRects()[0]
    if (box && box.bottom > top && box.bottom < innerHeight) return box
  }
  return null
}

/** Keeps the match nearest the reading position in place while the text is resized. */
function useSteadyMatch(ref: RefObject<HTMLElement | null>) {
  const size = readerFontSize.use()
  const font = readerFont.use()
  const running = useRef<{ until: number } | null>(null)
  useLayoutEffect(() => {
    const until = performance.now() + 250
    if (running.current) {
      running.current.until = until
      return
    }
    const card = ref.current!
    const scroller = readerScroller(card)
    const reading = scroller.clientHeight * matchAlignment
    // Runs before the new size is applied, so this is where the match was.
    const nearest = [...card.querySelectorAll('mark')]
      .map((mark) => ({ mark, box: mark.getBoundingClientRect() }))
      .filter(({ box }) => box.bottom > 0 && box.top < innerHeight)
      .toSorted((a, b) => Math.abs(a.box.top - reading) - Math.abs(b.box.top - reading))[0]
    if (!nearest) return
    const state = (running.current = { until })
    const keep = () => {
      scroller.scrollTop += nearest.mark.getBoundingClientRect().top - nearest.box.top
      if (performance.now() < state.until && card.isConnected) requestAnimationFrame(keep)
      else running.current = null
    }
    requestAnimationFrame(keep)
  }, [ref, size, font])
}

/** Resizes the text with two fingers. Returns whether the latest touch did, which is then not a tap. */
function usePinch(ref: RefObject<HTMLElement | null>) {
  const pinched = useRef(false)
  useEffect(() => {
    const card = ref.current!
    const span = ({ touches: [a, b] }: TouchEvent) => Math.hypot(a!.clientX - b!.clientX, a!.clientY - b!.clientY)
    let start: { span: number; size: number } | null = null

    const onStart = (event: TouchEvent) => {
      if (event.touches.length === 1) pinched.current = false
      if (event.touches.length !== 2 || span(event) === 0) return
      start = { span: span(event), size: readerFontSize.get() }
      pinched.current = true
      card.classList.add('pinching')
    }
    const onMove = (event: TouchEvent) => {
      if (!start || event.touches.length < 2) return
      if (event.cancelable) event.preventDefault()
      const size = (start.size * span(event)) / start.span
      readerFontSize.show(Math.max(fontSizes.minimum, Math.min(fontSizes.maximum, size)))
    }
    const onEnd = (event: TouchEvent) => {
      if (!start || event.touches.length > 1) return
      start = null
      card.classList.remove('pinching')
      saveSetting(readerFontSize, readerFontSize.get())
    }
    card.addEventListener('touchstart', onStart, { passive: true })
    card.addEventListener('touchmove', onMove, { passive: false })
    card.addEventListener('touchend', onEnd)
    card.addEventListener('touchcancel', onEnd)
    return () => {
      card.removeEventListener('touchstart', onStart)
      card.removeEventListener('touchmove', onMove)
      card.removeEventListener('touchend', onEnd)
      card.removeEventListener('touchcancel', onEnd)
    }
  }, [ref])
  return pinched
}
