// Canonical site origin, shared by metadata, sitemap and robots (server-safe: no 'use client').
// Fixed on purpose: Vercel redirects the bare domain to www, so every canonical/sitemap URL
// must use www regardless of what NEXT_PUBLIC_SITE_URL is set to.
export const SITE_URL = 'https://www.sivaneshakumar.in'

const RAW_API = (process.env.NEXT_PUBLIC_API_URL || '').trim().replace(/\/+$/, '')
export const SERVER_API_URL = RAW_API && !/^https?:\/\//i.test(RAW_API) ? `https://${RAW_API}` : RAW_API
