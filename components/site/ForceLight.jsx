'use client'

import { useEffect } from 'react'

/** Keeps a page in light mode (admin, printable resume) and restores dark mode when leaving. */
export default function ForceLight() {
  useEffect(() => {
    const el = document.documentElement
    const wasDark = el.classList.contains('dark')
    el.classList.remove('dark')
    return () => { if (wasDark) el.classList.add('dark') }
  }, [])
  return null
}
