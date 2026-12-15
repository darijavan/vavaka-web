import { icons } from './icon-paths'

export type IconName = keyof typeof icons

export const Icon = ({ name, className }: { name: IconName; className?: string }) => (
  <svg className={`icon ${className ?? ''}`} viewBox="0 0 24 24" aria-hidden="true">
    <path d={icons[name]} />
  </svg>
)
