'use client'

import { useEffect, useState } from 'react'
import seed from '@/backend/src/seed-data.js'

const RAW_API = (process.env.NEXT_PUBLIC_API_URL || '').trim().replace(/\/+$/, '')
export const API_URL = RAW_API && !/^https?:\/\//i.test(RAW_API) ? `https://${RAW_API}` : RAW_API

// Stored files are saved as "/api/files/<id>"; anything else (e.g. "/profile.jpeg"
// or a full https URL) is used as-is.
export const fileUrl = (u) => (!u ? '' : u.startsWith('/api/') ? API_URL + u : u)

export const resumeHref = (data) =>
  data?.resume?.mode === 'pdf' && data?.resume?.pdfFileId ? `${API_URL}/api/resume/download` : '/resume'

const CACHE_KEY = 'portfolio-cache-v1'

const withDefaults = (d) => {
  const out = { ...seed }
  for (const k of Object.keys(d || {})) if (d[k] !== null && d[k] !== undefined) out[k] = d[k]
  return out
}

/** Live portfolio data: shows server/cached/built-in data instantly, then swaps in the API data. */
export function usePortfolio(initial = null) {
  const [data, setData] = useState(() => (initial ? withDefaults(initial) : seed))
  const [live, setLive] = useState(false)

  useEffect(() => {
    if (!initial) try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null')
      if (cached) setData(withDefaults(cached))
    } catch {}
    if (!API_URL) return
    let alive = true
    fetch(`${API_URL}/api/portfolio`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => {
        if (!alive) return
        setData(withDefaults(d))
        setLive(true)
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(d)) } catch {}
      })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  return { data, live }
}

export async function api(path, { token, method = 'GET', body, form } = {}) {
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: form || (body !== undefined ? JSON.stringify(body) : undefined),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(json.error || `Request failed (${res.status})`)
    err.status = res.status
    throw err
  }
  return json
}
