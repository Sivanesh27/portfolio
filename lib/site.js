// Canonical site origin, shared by metadata, sitemap and robots (server-safe: no 'use client').
// Fixed on purpose: Vercel redirects the bare domain to www, so every canonical/sitemap URL
// must use www regardless of what NEXT_PUBLIC_SITE_URL is set to.
export const SITE_URL = 'https://www.sivaneshakumar.in'

const RAW_API = (process.env.NEXT_PUBLIC_API_URL || '').trim().replace(/\/+$/, '')
export const SERVER_API_URL = RAW_API && !/^https?:\/\//i.test(RAW_API) ? `https://${RAW_API}` : RAW_API

/** Server-side GET against the backend. Never throws: { status: 0 } means the API was unreachable. */
export async function serverGet(path, revalidate = 300) {
  if (!SERVER_API_URL) return { status: 0, data: null }
  try {
    const r = await fetch(`${SERVER_API_URL}${path}`, { next: { revalidate }, signal: AbortSignal.timeout(8000) })
    return { status: r.status, data: r.ok ? await r.json() : null }
  } catch {
    return { status: 0, data: null }
  }
}

/** Portfolio data as edited in the admin panel, merged over the built-in defaults (same rule as usePortfolio). */
export async function getPortfolio() {
  const seed = (await import('@/backend/src/seed-data.js')).default
  const { data } = await serverGet('/api/portfolio')
  const out = { ...seed }
  for (const k of Object.keys(data || {})) if (data[k] !== null && data[k] !== undefined) out[k] = data[k]
  return { data: out, live: !!data }
}
