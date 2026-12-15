'use client'

import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { copy } from '@/lib/copy'
import { fontSizes, readerFontSize, saveSetting } from '@/lib/storage'
import { IconButton } from './app-bar'
import { FontPicker } from './font-picker'
import { Modal } from './modal'

const step = 2

/**
 * The reader's Aa button. Its text options grow out of it and settle under the
 * app bar, centred over the prayer, which changes behind them.
 */
export function TextOptions() {
  const [place, setPlace] = useState<CSSProperties | null>(null)

  function open(button: HTMLElement) {
    // The visible circle, and the reader below its app bar.
    const from = button.firstElementChild!.getBoundingClientRect()
    const bar = button.closest('.app-bar')!.getBoundingClientRect()
    setPlace({
      '--from-x': `${from.left}px`,
      '--from-y': `${from.top}px`,
      '--from-size': `${from.width}px`,
      '--page-left': `${bar.left}px`,
      '--page-top': `${bar.bottom}px`,
      '--page-width': `${bar.width}px`,
    } as CSSProperties)
  }

  return (
    <>
      <IconButton
        label={copy.textOptions}
        // The panel takes the button's place while it is open. Still there, to get the focus back.
        style={{ opacity: place ? 0 : undefined }}
        onClick={(event) => open(event.currentTarget)}
      >
        <span className="glyph">Aa</span>
      </IconButton>
      {place && (
        <Modal
          className="text-options"
          label={copy.textOptions}
          style={place}
          duration={260}
          closesOnResize
          onClosed={() => setPlace(null)}
        >
          {() => <Panel />}
        </Modal>
      )}
    </>
  )
}

function Panel() {
  const size = readerFontSize.use() ?? fontSizes.initial
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // What the panel grows to.
    const content = ref.current!
    content.closest('dialog')!.style.setProperty('--height', `${content.offsetHeight}px`)
  }, [])

  const resize = (delta: number) =>
    saveSetting(readerFontSize, Math.max(fontSizes.minimum, Math.min(fontSizes.maximum, size + delta)))

  return (
    <>
      <div className="text-options-backdrop" aria-hidden="true" />
      <div className="text-options-panel">
        <div className="text-options-content" ref={ref}>
          <div className="size-buttons">
            <IconButton
              label={copy.decreaseTextSize}
              disabled={size <= fontSizes.minimum}
              onClick={() => resize(-step)}
            >
              A−
            </IconButton>
            <output>{Math.round(size)}</output>
            <IconButton
              label={copy.increaseTextSize}
              disabled={size >= fontSizes.maximum}
              onClick={() => resize(step)}
            >
              A+
            </IconButton>
          </div>
          <FontPicker />
        </div>
        <span className="glyph" aria-hidden="true">
          Aa
        </span>
      </div>
    </>
  )
}
