import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  const icon = (size: number, purpose: 'any' | 'maskable') => ({
    src: `/icons/Icon-${purpose === 'any' ? '' : 'maskable-'}${size}.png`,
    sizes: `${size}x${size}`,
    type: 'image/png',
    purpose,
  })
  return {
    name: 'Vavaka Bahá’í',
    short_name: 'Vavaka',
    description: 'Vavaka Bahá’í amin’ny teny malagasy.',
    lang: 'mg',
    start_url: '/',
    display: 'standalone',
    background_color: '#F4ECDA',
    theme_color: '#F4ECDA',
    icons: [icon(192, 'any'), icon(512, 'any'), icon(192, 'maskable'), icon(512, 'maskable')],
  }
}
