'use client'

import Link from 'next/link'
import { type ComponentProps, type ReactNode, useLayoutEffect, useRef } from 'react'
import { copy } from '@/lib/copy'
import { goBack, push } from '@/lib/navigation'
import { Icon, type IconName } from './icon'

/**
 * The frosted bar the page scrolls behind. `back` starts at the edge, with the
 * title as its label; other titles are centred (and start at the edge in the
 * split view's list pane).
 */
export const AppBar = ({
  leading,
  children,
  actions,
  startsAtEdge = false,
  className = '',
}: {
  leading?: ReactNode
  children: ReactNode
  actions?: ReactNode
  startsAtEdge?: boolean
  className?: string
}) => (
  <header className={`app-bar ${startsAtEdge ? 'app-bar-start' : ''} ${leading ? 'has-leading' : ''} ${className}`}>
    <div className="toolbar">
      <div className="leading">{leading}</div>
      {children}
      <div className="actions">{actions}</div>
    </div>
  </header>
)

const titleSizes = [null, 17, 15]

/** On two lines when it is long, and smaller when that is not enough. What is still cut off shows in a tooltip. */
function FittedText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const element = ref.current!
    const fit = () => {
      let overflows = false
      // By a line, not by the few pixels letters may stick out.
      for (const size of titleSizes) {
        element.style.fontSize = size ? `${size / 16}rem` : ''
        overflows = element.scrollHeight > element.clientHeight + 8
        if (!overflows) break
      }
      if (overflows) element.dataset.tip = text
      else delete element.dataset.tip
    }
    fit()
    void document.fonts.ready.then(fit)
    const observer = new ResizeObserver(fit)
    observer.observe(element.closest('.toolbar')!)
    return () => observer.disconnect()
  }, [text])

  return (
    <span ref={ref} className="fitted">
      {text}
    </span>
  )
}

export const PageTitle = ({ children, className = '' }: { children: string; className?: string }) => (
  <h1 className={`page-title ${className}`}>
    <FittedText text={children} />
  </h1>
)

/** Back chevron, with the category name as an optional label. */
export function BackAction({
  onBack,
  label,
  labelIsTitle = false,
}: {
  onBack: string | (() => void)
  label?: string | null
  labelIsTitle?: boolean
}) {
  const button = (
    <button
      type="button"
      className="back ink"
      aria-label={labelIsTitle || !label ? copy.back : `${copy.back}, ${label}`}
      onClick={() => (typeof onBack === 'string' ? goBack(onBack) : onBack())}
    >
      <Icon name="chevronLeft" />
      {label && (
        <span className={labelIsTitle ? 'bar-title' : 'bar-label'}>
          <FittedText text={label} />
        </span>
      )}
    </button>
  )
  return (
    <>
      {button}
      {labelIsTitle && label && <h1 className="visually-hidden">{label}</h1>}
    </>
  )
}

export const IconButton = ({
  icon,
  label,
  children,
  className = '',
  ...props
}: { icon?: IconName; label: string } & ComponentProps<'button'>) => (
  <button type="button" aria-label={label} data-tip={label} className={`icon-button ${className}`} {...props}>
    <span className="ink">{icon ? <Icon name={icon} /> : children}</span>
  </button>
)

/** A link that opens its page with the app's transition. */
export const PushLink = ({ href, children, ...props }: { href: string } & Omit<ComponentProps<typeof Link>, 'href'>) => (
  <Link
    {...props}
    href={href}
    onNavigate={(event) => {
      event.preventDefault()
      push(href)
    }}
  >
    {children}
  </Link>
)

export const IconLink = ({ icon, label, href, className = '' }: { icon: IconName; label: string; href: string; className?: string }) => (
  <PushLink href={href} aria-label={label} data-tip={label} className={`icon-button ${className}`}>
    <span className="ink">
      <Icon name={icon} />
    </span>
  </PushLink>
)
