import { copy } from '@/lib/copy'
import { Icon } from './icon'

export const SearchField = ({
  value,
  onChange,
  autoFocus = false,
}: {
  value: string
  onChange: (value: string) => void
  autoFocus?: boolean
}) => (
  <label className="search-field">
    <Icon name="search" />
    <input
      type="text"
      inputMode="search"
      enterKeyHint="search"
      autoComplete="off"
      aria-label={copy.searchPrayers}
      placeholder={copy.searchPrayers}
      // The page is only opened to search.
      // oxlint-disable-next-line jsx-a11y/no-autofocus
      autoFocus={autoFocus}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => {
        // Results show while typing; this only closes the phone's keyboard.
        if (event.key === 'Enter') event.currentTarget.blur()
      }}
    />
  </label>
)
