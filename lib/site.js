// Canonical site origin, shared by metadata, sitemap and robots (server-safe: no 'use client').
const CANONICAL = 'https://www.sivaneshakumar.in'

function siteUrl() {
  let u = (process.env.NEXT_PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '')
  if (!u) return CANONICAL
  if (!/^https?:\/\//i.test(u)) u = `https://${u}`
  try { return new URL(u).origin } catch { return CANONICAL }
}

export const SITE_URL = siteUrl()

const RAW_API = (process.env.NEXT_PUBLIC_API_URL || '').trim().replace(/\/+$/, '')
export const SERVER_API_URL = RAW_API && !/^https?:\/\//i.test(RAW_API) ? `https://${RAW_API}` : RAW_API
