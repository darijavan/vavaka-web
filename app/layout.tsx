import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'
import { Shell } from '@/components/shell'
import { bootScript } from '@/lib/boot'
import './globals.css'

// Preloaded, so that text doesn't change its size under the reader.
const spectral = localFont({
  variable: '--spectral',
  src: [
    { path: './fonts/Spectral-Regular.woff2', weight: '400' },
    { path: './fonts/Spectral-Italic.woff2', weight: '400', style: 'italic' },
    { path: './fonts/Spectral-Medium.woff2', weight: '500' },
    { path: './fonts/Spectral-SemiBold.woff2', weight: '600' },
    { path: './fonts/Spectral-SemiBoldItalic.woff2', weight: '600', style: 'italic' },
  ],
})
const hankenGrotesk = localFont({
  variable: '--hanken-grotesk',
  src: [
    { path: './fonts/HankenGrotesk-Regular.woff2', weight: '400' },
    { path: './fonts/HankenGrotesk-Medium.woff2', weight: '500' },
    { path: './fonts/HankenGrotesk-SemiBold.woff2', weight: '600' },
    { path: './fonts/HankenGrotesk-Bold.woff2', weight: '700' },
  ],
})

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
    <html lang="mg" className={`${spectral.variable} ${hankenGrotesk.variable}`} suppressHydrationWarning>
      <head>
        {/* With cookies, which the Cloudflare Access login in front of the site needs. */}
        <link rel="manifest" href="/manifest.webmanifest" crossOrigin="use-credentials" />
        <meta name="theme-color" content="#F4ECDA" suppressHydrationWarning />
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  )
}
