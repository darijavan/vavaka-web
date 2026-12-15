import type { Metadata } from 'next'
import { AppBar, PageTitle, PushLink } from '@/components/app-bar'
import { Icon } from '@/components/icon'
import { SectionLabel } from '@/components/messages'
import { DoneButton, ReaderSettings, ThemeSwitcher } from '@/components/settings-controls'
import { copy } from '@/lib/copy'

export const metadata: Metadata = { title: copy.settings }

export default function SettingsPage() {
  return (
    <div className="page">
      <AppBar actions={<DoneButton />}>
        <PageTitle>{copy.settings}</PageTitle>
      </AppBar>
      <SectionLabel className="group-label">{copy.appearance}</SectionLabel>
      <div className="group">
        <ThemeSwitcher />
        <ReaderSettings />
      </div>
      <SectionLabel className="group-label">App</SectionLabel>
      <ul className="group">
        <li>
          <PushLink href="/settings/privacy" className="setting-row ink">
            {copy.privacyPolicy}
            <Icon name="chevronRight" />
          </PushLink>
        </li>
        <li>
          <PushLink href="/settings/contact" className="setting-row ink">
            {copy.contact}
            <Icon name="chevronRight" />
          </PushLink>
        </li>
        <li className="setting-row">
          {copy.version}
          <span className="setting-value">{process.env.APP_VERSION}</span>
        </li>
      </ul>
    </div>
  )
}
