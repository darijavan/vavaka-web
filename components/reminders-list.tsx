'use client'

import { useState } from 'react'
import { copy } from '@/lib/copy'
import { requestPermission } from '@/lib/notifications'
import { type Reminder, daysLabel, maxNotifications, notificationCount, timeLabel } from '@/lib/reminders'
import { reminders } from '@/lib/storage'
import { IconButton } from './app-bar'
import { Icon } from './icon'
import { EmptyState, SectionLabel } from './messages'
import { ReminderEditor } from './reminder-editor'
import { showMessage } from './snackbar'

/** Shows a message instead of losing the change silently. */
function save(list: Reminder[]) {
  try {
    reminders.set(list)
  } catch {
    showMessage(copy.reminderSaveFailed)
  }
}

async function setEnabled(reminder: Reminder, enabled: boolean) {
  if (enabled && !(await requestPermission())) return showMessage(copy.permissionDenied)
  const current = reminders.get()
  const next = current.map((r) => (r === reminder ? { ...r, enabled } : r))
  if (enabled && notificationCount(next) > maxNotifications) return showMessage(copy.tooManyReminders)
  save(next)
}

export function RemindersList() {
  const items = reminders.use()
  const [editor, setEditor] = useState<{ existing: Reminder | null } | null>(null)
  if (!items) return null

  const addButton = (
    <button type="button" className="add-button ink" onClick={() => setEditor({ existing: null })}>
      <Icon name="add" />
      <span>{copy.addReminder}</span>
    </button>
  )

  return (
    <>
      {items.length ? (
        <>
          <SectionLabel className="group-label">{copy.remindersLabel}</SectionLabel>
          <ul className="group">
            {items.map((reminder) => (
              <ReminderRow
                key={`${timeLabel(reminder)} ${reminder.days}`}
                reminder={reminder}
                onEdit={() => setEditor({ existing: reminder })}
              />
            ))}
          </ul>
          <div className="add-area">{addButton}</div>
        </>
      ) : (
        <EmptyState icon="bell" action={addButton}>
          {copy.remindersEmpty}
        </EmptyState>
      )}
      {editor && <ReminderEditor existing={editor.existing} onClosed={() => setEditor(null)} />}
    </>
  )
}

function ReminderRow({ reminder, onEdit }: { reminder: Reminder; onEdit: () => void }) {
  const { enabled, label, prayer, days } = reminder
  const time = timeLabel(reminder)
  return (
    <li className={`reminder-row ${enabled ? '' : 'off'}`}>
      <button
        type="button"
        role="switch"
        className="switch"
        aria-checked={enabled}
        aria-label={`${time} ${label}`.trim()}
        onClick={() => void setEnabled(reminder, !enabled)}
      >
        <span />
      </button>
      <button type="button" className="reminder-text ink" onClick={onEdit}>
        <span className="reminder-time">{time}</span>
        {label && <span className="reminder-label">{label}</span>}
        <span className="reminder-days">{[daysLabel(days), prayer?.title].filter(Boolean).join(' · ')}</span>
      </button>
      <IconButton
        icon="trash"
        label={copy.deleteReminder}
        className="muted"
        onClick={() => save(reminders.get().filter((r) => r !== reminder))}
      />
    </li>
  )
}
