'use client'

import { useState } from 'react'
import { copy } from '@/lib/copy'
import { usePrayers } from '@/lib/dataset-client'
import { requestPermission } from '@/lib/notifications'
import { type Prayer, fullTitle } from '@/lib/prayers'
import { type Reminder, dayBit, everyDay, saveReminder } from '@/lib/reminders'
import { matches, searchPattern } from '@/lib/search'
import { reminders } from '@/lib/storage'
import { AppBar, BackAction, IconButton, PageTitle } from './app-bar'
import { Icon } from './icon'
import { EmptyState, ErrorMessage, SectionLabel } from './messages'
import { Modal } from './modal'
import { SearchField } from './search-field'
import { TimeWheel } from './time-wheel'

/** New reminders start at the first free full hour from 06:00. */
function newReminder(): Reminder {
  const taken = reminders.get()
  const hours = Array.from({ length: 24 }, (_, i) => (6 + i) % 24)
  const hour = hours.find((h) => !taken.some((r) => r.hour === h && r.minute === 0)) ?? 6
  return { hour, minute: 0, enabled: true, label: '', prayer: null, days: everyDay }
}

export function ReminderEditor({ existing, onClosed }: { existing: Reminder | null; onClosed: () => void }) {
  const [draft, setDraft] = useState(() => existing ?? newReminder())
  const [saving, setSaving] = useState(false)
  const [picking, setPicking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const title = existing ? copy.editReminder : copy.addReminder

  const change = (changes: Partial<Reminder>) => {
    setDraft((current) => ({ ...current, ...changes }))
    setError(null)
  }

  async function save(close: () => void) {
    const attempt = () => saveReminder(reminders.get(), draft, existing)
    if (attempt() === 'timeInUse') return setError(copy.reminderTimeInUse)
    setSaving(true)
    setError(null)
    try {
      if (!existing && !(await requestPermission())) return setError(copy.permissionDenied)
      // Again: the list may have changed while the browser asked.
      const result = attempt()
      if (result === 'timeInUse') return setError(copy.reminderTimeInUse)
      if (result === 'tooMany') return setError(copy.tooManyReminders)
      reminders.set(result)
      close()
    } catch {
      setError(copy.reminderSaveFailed)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal className="dialog" label={title} onClosed={onClosed}>
      {(close) => (
        <>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (!saving) void save(close)
          }}
        >
          <div className="dialog-scroll">
            <h2>{title}</h2>
            <p className="field-name" aria-hidden="true">
              {copy.reminderTime}
            </p>
            <TimeWheel hour={draft.hour} minute={draft.minute} disabled={saving} onChange={change} />
            <p className="field-name days-name" aria-hidden="true">
              {copy.reminderDays}
            </p>
            <div className="chips" role="group" aria-label={copy.reminderDays}>
              {copy.weekdays.map((name, index) => {
                const bit = dayBit(index + 1)
                return (
                  <button
                    key={name}
                    type="button"
                    className="chip"
                    aria-pressed={(draft.days & bit) !== 0}
                    // The last selected day stays on: a reminder needs a day.
                    disabled={saving || draft.days === bit}
                    onClick={() => change({ days: draft.days ^ bit })}
                  >
                    <span className="ink">{name}</span>
                  </button>
                )
              })}
            </div>
            <label className={`text-field ${draft.label ? 'filled-in' : ''}`}>
              <span>{copy.reminderLabel}</span>
              <input
                type="text"
                placeholder={copy.reminderTitle}
                disabled={saving}
                value={draft.label}
                onChange={(event) => change({ label: event.target.value })}
              />
            </label>
            <div className="prayer-choice">
              <button
                type="button"
                className="button outlined ink"
                disabled={saving}
                onClick={() => setPicking(true)}
              >
                <Icon name="book" />
                <span>{draft.prayer?.title ?? copy.choosePrayer}</span>
              </button>
              {draft.prayer && (
                <IconButton
                  icon="close"
                  label={copy.removePrayer}
                  disabled={saving}
                  onClick={() => change({ prayer: null })}
                />
              )}
            </div>
            {error && (
              <p className="field-error" role="alert">
                {error}
              </p>
            )}
          </div>
          <div className="dialog-actions">
            <button type="button" className="button text ink" disabled={saving} onClick={close}>
              {copy.cancel}
            </button>
            <button type="submit" className="button filled ink" disabled={saving}>
              {copy.saveReminder}
            </button>
          </div>
        </form>
          {picking && (
            <PrayerPicker
              onChosen={(prayer) => change({ prayer: { id: prayer.id, title: fullTitle(prayer) } })}
              onClosed={() => setPicking(false)}
            />
          )}
        </>
      )}
    </Modal>
  )
}

/** Full-screen list of every prayer by category, filtered by title. */
function PrayerPicker({ onChosen, onClosed }: { onChosen: (prayer: Prayer) => void; onClosed: () => void }) {
  const categories = usePrayers()
  const [query, setQuery] = useState('')
  const pattern = searchPattern(query.trim())
  const found =
    categories instanceof Error
      ? []
      : (categories ?? [])
          .map((category) => ({
            ...category,
            prayers: category.prayers.filter((p) => !pattern || matches(pattern, fullTitle(p))),
          }))
          .filter((category) => category.prayers.length)

  return (
    <Modal className="picker" label={copy.choosePrayer} onClosed={onClosed}>
      {(close) => (
        <div className="page">
          <div className="pinned">
            <AppBar leading={<BackAction onBack={close} />}>
              <PageTitle>{copy.choosePrayer}</PageTitle>
            </AppBar>
            <SearchField value={query} onChange={setQuery} />
          </div>
          {categories instanceof Error && <ErrorMessage error={categories} />}
          {Array.isArray(categories) && !found.length && (
            <EmptyState icon="searchOff">{copy.noResults}</EmptyState>
          )}
          {found.map((category) => (
            <section key={category.slug}>
              <SectionLabel>{category.name}</SectionLabel>
              {category.prayers.map((prayer) => (
                <button
                  key={prayer.id}
                  type="button"
                  className="picker-row ink"
                  onClick={() => {
                    onChosen(prayer)
                    close()
                  }}
                >
                  <span>{fullTitle(prayer)}</span>
                  <small>{prayer.author}</small>
                </button>
              ))}
            </section>
          ))}
        </div>
      )}
    </Modal>
  )
}
