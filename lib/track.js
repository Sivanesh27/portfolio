// Tiny first-party analytics: fire-and-forget beacons, no cookies, no third parties.
import { API_URL } from '@/lib/api'

export function track(payload) {
  if (typeof window === 'undefined' || !API_URL) return
  if (navigator.doNotTrack === '1' || /^\/admin/.test(location.pathname)) return
  try {
    const body = new Blob([JSON.stringify(payload)], { type: 'text/plain' })
    if (!navigator.sendBeacon?.(`${API_URL}/api/track`, body)) {
      fetch(`${API_URL}/api/track`, { method: 'POST', body: JSON.stringify(payload), keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(() => {})
    }
  } catch { /* never break the page for stats */ }
}

export function trackView(path) {
  let isNew = false
  try {
    const today = new Date().toISOString().slice(0, 10)
    isNew = localStorage.getItem('v-day') !== today
    if (isNew) localStorage.setItem('v-day', today)
  } catch {}
  track({ type: 'view', path, new: isNew, ref: isNew ? document.referrer : '' })
}
