import type { Metadata } from 'next'
import { AppBar, BackAction, PageTitle } from '@/components/app-bar'
import { SectionLabel } from '@/components/messages'
import { appPrivacyUrl, copy, supportEmail } from '@/lib/copy'

export const metadata: Metadata = { title: copy.privacyPolicy }

/** The website's policy. The app's own is in the app's repository, linked at the end. */
export default function PrivacyPage() {
  return (
    <div className="page">
      <AppBar leading={<BackAction onBack="/settings" />}>
        <PageTitle>{copy.privacyPolicy}</PageTitle>
      </AppBar>
      <div className="document">
        <p>{copy.privacyIntro}</p>
        {copy.privacySections.map(([heading, text]) => (
          <section key={heading}>
            <SectionLabel>{heading}</SectionLabel>
            <p>{text}</p>
          </section>
        ))}
        <section>
          <SectionLabel>{copy.privacyQuestions}</SectionLabel>
          <p>
            {copy.privacyContact} <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
          </p>
          <p>
            <a href={appPrivacyUrl}>{copy.privacyApp}</a>
          </p>
          <p>{copy.privacyUpdated}</p>
        </section>
      </div>
    </div>
  )
}
