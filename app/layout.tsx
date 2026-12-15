import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { Shell } from '@/components/shell'
import { bootScript } from '@/lib/boot'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://vavaka.app'),
  title: { default: 'Vavaka', template: '%s · Vavaka' },
  description: 'Vavaka Bahá’í amin’ny teny malagasy.',
  applicationName: 'Vavaka',
  appleWebApp: { title: 'Vavaka', statusBarStyle: 'default' },
  icons: { icon: '/favicon.png', apple: '/icons/Icon-192.png' },
  openGraph: { siteName: 'Vavaka', type: 'website', locale: 'mg_MG', images: '/icons/Icon-512.png' },
}

export const viewport: Viewport = { viewportFit: 'cover' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The script below sets attributes from the saved settings.
    <html lang="mg" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#F4ECDA" suppressHydrationWarning />
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  )
}
