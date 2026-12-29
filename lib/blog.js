'use client'

import { useEffect, useState } from 'react'
import { API_URL } from '@/lib/api'

const LIST_CACHE = 'portfolio-blogs-v1'

export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''

/** Published posts (title, cover, excerpt… no body). Cached for instant paint. */
export function useBlogs(initial = null) {
  const [posts, setPosts] = useState(initial)
  useEffect(() => {
    if (!initial) try { const c = JSON.parse(localStorage.getItem(LIST_CACHE) || 'null'); if (c) setPosts(c) } catch {}
    if (!API_URL) return setPosts((p) => p || [])
    let alive = true
    fetch(`${API_URL}/api/blogs`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => {
        if (!alive) return
        setPosts(d)
        try { localStorage.setItem(LIST_CACHE, JSON.stringify(d)) } catch {}
      })
      .catch(() => alive && setPosts((p) => p || []))
    return () => { alive = false }
  }, [])
  return posts
}

/** One full post by slug (optionally pre-filled by the server for crawlers). */
export function useBlog(slug, initial = null) {
  const [state, setState] = useState({ post: initial, error: '' })
  useEffect(() => {
    if (!slug || !API_URL) return
    let alive = true
    fetch(`${API_URL}/api/blogs/${encodeURIComponent(slug)}`, { cache: 'no-store' })
      .then(async (r) => (r.ok ? r.json() : Promise.reject(new Error((await r.json().catch(() => ({}))).error || 'Post not found'))))
      .then((post) => alive && setState({ post, error: '' }))
      .catch((e) => alive && setState((s) => (s.post ? s : { post: null, error: e.message })))
    return () => { alive = false }
  }, [slug])
  return state
}
