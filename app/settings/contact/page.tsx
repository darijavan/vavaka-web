import type { Metadata } from 'next'
import { AppBar, BackAction, PageTitle } from '@/components/app-bar'
import { copy, issuesUrl, supportEmail } from '@/lib/copy'

export const metadata: Metadata = { title: copy.contact }

export default function ContactPage() {
  return (
    <div className="page">
      <AppBar leading={<BackAction onBack="/settings" />}>
        <PageTitle>{copy.contact}</PageTitle>
      </AppBar>
      <div className="document">
        <p>{copy.contactIntro}</p>
      </div>
      <ul className="group">
        <li>
          <a href={`mailto:${supportEmail}`} className="contact-row ink">
            {copy.contactEmail}
            <small>{supportEmail}</small>
          </a>
        </li>
        <li>
          <a href={issuesUrl} className="contact-row ink">
            {copy.contactIssues}
            <small>{copy.contactIssuesNote}</small>
          </a>
        </li>
      </ul>
    </div>
  )
}
