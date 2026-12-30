'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { trackView } from '@/lib/track'

/** Counts one page view per route change, after the page has loaded (idle time). */
export default function Tracker() {
  const path = usePathname()
  useEffect(() => {
    if (!path || path.startsWith('/admin')) return
    const go = () => trackView(path)
    const id = window.requestIdleCallback ? requestIdleCallback(go, { timeout: 4000 }) : setTimeout(go, 1500)
    return () => (window.cancelIdleCallback ? cancelIdleCallback(id) : clearTimeout(id))
  }, [path])
  return null
}
