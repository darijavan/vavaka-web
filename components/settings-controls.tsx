'use client'

import type { CSSProperties } from 'react'
import { copy } from '@/lib/copy'
import { goBack } from '@/lib/navigation'
import { type ThemeMode, fontSizes, readerFontSize, saveSetting, themeMode } from '@/lib/storage'
import { IconButton } from './app-bar'
import { Choice, FontPicker } from './font-picker'
import { Icon, type IconName } from './icon'

export const DoneButton = () => <IconButton icon="check" label={copy.done} onClick={() => goBack('/')} />

const themes: [ThemeMode, string, IconName][] = [
  ['system', copy.themeSystem, 'phone'],
  ['light', copy.themeLight, 'sun'],
  ['dark', copy.themeDark, 'moon'],
]

export function ThemeSwitcher() {
  const selected = themeMode.use()
  return (
    <div className="theme-switcher" role="radiogroup" aria-label={copy.appearance}>
      {themes.map(([mode, label, icon]) => (
        <Choice key={mode} name="theme" checked={selected === mode} onChoose={() => saveSetting(themeMode, mode)}>
          <span className="ink">
            <Icon name={icon} />
            <span>{label}</span>
          </span>
        </Choice>
      ))}
    </div>
  )
}

export function ReaderSettings() {
  const size = readerFontSize.use() ?? fontSizes.initial
  const { minimum, maximum } = fontSizes
  const progress = (size - minimum) / (maximum - minimum)
  return (
    <div className="reader-settings">
      <label className="size-label" htmlFor="text-size">
        {copy.prayerTextSize}
        <span className="setting-value">{Math.round(size)}</span>
      </label>
      <div className="slider" style={{ '--progress': progress } as CSSProperties}>
        <input
          id="text-size"
          type="range"
          min={minimum}
          max={maximum}
          step={1}
          value={Math.round(size)}
          onChange={(event) => saveSetting(readerFontSize, Number(event.target.value))}
        />
        <span className="slider-value" aria-hidden="true">
          <b>{Math.round(size)}</b>
        </span>
      </div>
      <FontPicker />
      <p className="reader-sample">{copy.prayerSample}</p>
    </div>
  )
}
