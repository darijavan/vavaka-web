import type { Metadata } from 'next'
import { AppBar, PageTitle } from '@/components/app-bar'
import { RemindersList } from '@/components/reminders-list'
import { copy } from '@/lib/copy'

export const metadata: Metadata = { title: copy.reminders }

export default function RemindersPage() {
  return (
    <div className="page">
      <AppBar>
        <PageTitle>{copy.reminders}</PageTitle>
      </AppBar>
      <RemindersList />
    </div>
  )
}
