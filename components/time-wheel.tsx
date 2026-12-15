'use client'

import { useEffect, useRef } from 'react'
import { copy } from '@/lib/copy'

// The look of Flutter's CupertinoDatePicker.
const itemHeight = 32
const height = 150
const radius = (height * 1.07) / 2
/** Radians an item turns for each pixel it is off centre. */
const turn = (2 * Math.asin(1 / 1.07)) / 1.25 / height
const magnification = 2.35 / 2.1
/** Items drawn on each side of the centre; the next ones are behind the wheel. */
const reach = 4

export const TimeWheel = ({
  hour,
  minute,
  disabled,
  onChange,
}: {
  hour: number
  minute: number
  disabled: boolean
  onChange: (time: { hour?: number; minute?: number }) => void
}) => (
  <div className="time-wheel" role="group" aria-label={copy.reminderTime} inert={disabled}>
    <div className="time-wheel-selection" />
    <Wheel count={24} value={hour} label={copy.hours} onChange={(value) => onChange({ hour: value })} />
    <Wheel count={60} value={minute} label={copy.minutes} onChange={(value) => onChange({ minute: value })} />
  </div>
)

/** An endless wheel: a native scroller, with the numbers drawn over it as on a cylinder. */
function Wheel({
  count,
  value,
  label,
  onChange,
}: {
  count: number
  value: number
  label: string
  onChange: (value: number) => void
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const numbers = useRef<HTMLDivElement>(null)
  // Enough turns that no single fling reaches an end; recentred when it stops.
  const turns = 2 * Math.ceil(200 / count) + 1
  const middle = ((turns - 1) / 2) * count
  const wrap = (index: number) => ((index % count) + count) % count
  const latest = useRef({ value, onChange })
  useEffect(() => {
    latest.current = { value, onChange }
  })

  useEffect(() => {
    const element = scroller.current!
    const items = [...numbers.current!.children] as HTMLElement[]
    const draw = () => {
      const position = element.scrollTop / itemHeight
      const centre = Math.round(position)
      items.forEach((item, i) => {
        const index = centre + i - reach
        const offset = (index - position) * itemHeight
        const angle = offset * turn
        const near = Math.max(0, 1 - Math.abs(index - position))
        item.textContent = String(wrap(index)).padStart(2, '0')
        item.style.visibility = Math.abs(angle) < Math.PI / 2 ? '' : 'hidden'
        item.style.opacity = index === centre ? '1' : '0.447'
        item.style.transform =
          `translateZ(${-radius}px) rotateX(${-angle}rad) translateZ(${radius}px) ` +
          `scale(${1 + (magnification - 1) * near})`
      })
      if (wrap(centre) !== latest.current.value) latest.current.onChange(wrap(centre))
    }
    let settled: ReturnType<typeof setTimeout>
    const onScroll = () => {
      draw()
      clearTimeout(settled)
      settled = setTimeout(() => {
        const index = Math.round(element.scrollTop / itemHeight)
        if (Math.abs(index - middle) > count) element.scrollTop = (middle + wrap(index)) * itemHeight
      }, 300)
    }
    element.scrollTop = (middle + latest.current.value) * itemHeight
    draw()
    element.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      clearTimeout(settled)
      element.removeEventListener('scroll', onScroll)
    }
    // `wrap` only depends on `count`.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [count, middle])

  const move = (by: number) =>
    scroller.current!.scrollTo({
      top: (Math.round(scroller.current!.scrollTop / itemHeight) + by) * itemHeight,
      behavior: 'smooth',
    })

  return (
    <div
      className="wheel"
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={count - 1}
      aria-valuetext={`${value} ${label}`}
      onKeyDown={(event) => {
        const by = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5 }[event.key]
        if (!by) return
        event.preventDefault()
        move(by)
      }}
    >
      {/* Outside the keyboard's reach: the wheel itself is the control. */}
      {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
      <div
        ref={scroller}
        className="wheel-scroller"
        tabIndex={-1}
        onClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect()
          const y = (event.clientY - box.top - height / 2) / radius
          move(Math.round(Math.asin(Math.max(-1, Math.min(1, y))) / turn / itemHeight))
        }}
      >
        {Array.from({ length: turns * count }, (_, index) => (
          <div key={index} className="wheel-stop" />
        ))}
      </div>
      <div ref={numbers} className="wheel-numbers" aria-hidden="true">
        {Array.from({ length: 2 * reach + 1 }, (_, index) => (
          <div key={index} />
        ))}
      </div>
    </div>
  )
}
