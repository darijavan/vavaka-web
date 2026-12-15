import type { ReactNode } from 'react'
import { copy } from '@/lib/copy'
import { loadPrayers } from '@/lib/dataset-client'
import { Icon, type IconName } from './icon'

/** Centred icon bubble with a short message, used by empty pages. */
export const EmptyState = ({
  icon,
  plain = false,
  children,
  action,
}: {
  icon: IconName
  plain?: boolean
  children: string
  action?: ReactNode
}) => (
  <div className="centred empty-state">
    <div className={`bubble ${plain ? 'bubble-plain' : ''}`}>
      <Icon name={icon} />
    </div>
    <p>{children}</p>
    {action}
  </div>
)

export const ErrorMessage = ({ error }: { error: Error }) => (
  <div className="centred error-message" role="alert">
    <p>{copy.loadFailed}</p>
    <p className="error-detail">{error.message}</p>
    <button type="button" className="button filled ink" onClick={() => void loadPrayers()}>
      {copy.retry}
    </button>
  </div>
)

/** Upper-case overline above lists, read in normal case by screen readers. */
export const SectionLabel = ({ children, className = '' }: { children: string; className?: string }) => (
  <h2 className={`section-label ${className}`}>{children}</h2>
)
