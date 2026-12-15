'use client'

import { useEffect } from 'react'
import { createSignal } from '@/lib/signal'

const message = createSignal<{ text: string } | null>(null)

export const showMessage = (text: string) => message.set({ text })

export function Snackbar() {
  const current = message.use()
  useEffect(() => {
    if (!current) return
    const timer = setTimeout(() => message.set(null), 4000)
    return () => clearTimeout(timer)
  }, [current])

  return (
    <div className="snackbar-area" role="status">
      {current && (
        <div className="snackbar" key={current.text}>
          {current.text}
        </div>
      )}
    </div>
  )
}
