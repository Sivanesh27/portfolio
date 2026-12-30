'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import {
  Search, FolderKanban, PenLine, Hash, FileDown, FlaskConical, Moon, Sun, Mail, Copy, CornerDownLeft, BookOpen,
} from 'lucide-react'
import { usePortfolio, resumeHref } from '@/lib/api'
import { useBlogs } from '@/lib/blog'
import { projectSlug } from '@/lib/projects'
import { NAV } from './Navbar'
import { setTheme } from './ThemeToggle'

const norm = (s) => String(s || '').toLowerCase()
function score(item, q) {
  if (!q) return 1
  const hay = norm(`${item.title} ${item.sub || ''} ${item.keywords || ''}`)
  const words = norm(q).split(/\s+/).filter(Boolean)
  if (!words.every((w) => hay.includes(w))) return 0
  return (norm(item.title).startsWith(words[0]) ? 3 : 0) + (norm(item.title).includes(norm(q)) ? 2 : 0) + 1
}

export default function CommandPalette({ open, onClose }) {
  const { data } = usePortfolio()
  const posts = useBlogs()
  const router = useRouter()
  const path = usePathname()
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const inputRef = useRef(null)
  const listRef = useRef(null)
  const lastFocus = useRef(null)

  useEffect(() => {
    if (!open) return
    lastFocus.current = document.activeElement
    setQ(''); setSel(0)
    const t = setTimeout(() => inputRef.current?.focus(), 10)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { clearTimeout(t); document.body.style.overflow = prev; lastFocus.current?.focus?.() }
  }, [open])

  const go = (href) => {
    onClose()
    if (href.startsWith('#')) {
      if (path === '/') document.getElementById(href.slice(1))?.scrollIntoView({ behavior: 'smooth' })
      else router.push(`/${href}`)
    } else if (/^https?:/.test(href)) window.open(href, '_blank', 'noopener')
    else router.push(href)
  }

  const items = useMemo(() => {
    const p = data.profile || {}
    const dark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
    const out = []
    for (const n of NAV) out.push({ group: 'Sections', icon: Hash, title: n.label, run: () => go(n.page || `#${n.id}`) })
    for (const x of (data.projects || []).filter(Boolean)) {
      out.push({ group: 'Projects', icon: FolderKanban, title: x.name, sub: x.subtitle || x.category, keywords: `${(x.tech || []).join(' ')} ${x.category || ''}`, run: () => go(`/projects/${projectSlug(x)}`) })
    }
    for (const b of (posts || []).filter((b) => b && b.slug && b.published !== false)) {
      out.push({ group: 'Blog', icon: PenLine, title: b.title, sub: (b.tags || []).join(' · '), keywords: b.excerpt, run: () => go(`/blog/${b.slug}`) })
    }
    out.push(
      { group: 'Pages', icon: FlaskConical, title: 'Live ECG lab', sub: 'Heartbeat detection in your browser', keywords: 'demo ecg heart', run: () => go('/lab') },
      { group: 'Pages', icon: BookOpen, title: 'All blog posts', run: () => go('/blog') },
      { group: 'Actions', icon: FileDown, title: 'Download resume', keywords: 'cv pdf', run: () => go(resumeHref(data) || '/resume') },
      { group: 'Actions', icon: dark ? Sun : Moon, title: dark ? 'Switch to light mode' : 'Switch to dark mode', keywords: 'theme dark light', run: () => { setTheme(!dark); onClose() } },
    )
    if (p.email) {
      out.push(
        { group: 'Actions', icon: Mail, title: 'Send an email', sub: p.email, run: () => { onClose(); location.href = `mailto:${p.email}` } },
        { group: 'Actions', icon: Copy, title: 'Copy email address', sub: p.email, run: () => { navigator.clipboard?.writeText(p.email); onClose() } },
      )
    }
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, posts, open])

  const results = useMemo(() => {
    const scored = items.map((it) => ({ it, s: score(it, q) })).filter((r) => r.s > 0)
    if (q) scored.sort((a, b) => b.s - a.s)
    return scored.map((r) => r.it).slice(0, q ? 30 : 60)
  }, [items, q])

  useEffect(() => { setSel(0) }, [q])
  useEffect(() => { listRef.current?.querySelector(`[data-i="${sel}"]`)?.scrollIntoView({ block: 'nearest' }) }, [sel])

  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose() }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(results.length - 1, s + 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)) }
    else if (e.key === 'Enter') { e.preventDefault(); results[sel]?.run() }
    else if (e.key === 'Tab') e.preventDefault() // keep focus in the dialog
  }

  if (!open) return null
  let lastGroup = ''
  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center p-3 sm:p-6 pt-[10vh]" onKeyDown={onKey}>
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div role="dialog" aria-modal="true" aria-label="Search the site" className="relative w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 border-b border-slate-200">
          <Search size={18} className="text-slate-400 shrink-0" aria-hidden />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search projects, posts, sections…"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmdk-list"
            aria-activedescendant={results[sel] ? `cmdk-${sel}` : undefined}
            className="flex-1 h-14 bg-transparent outline-none text-[15px] text-slate-900 placeholder:text-slate-400"
          />
          <kbd className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md border border-slate-200 text-slate-400">Esc</kbd>
        </div>
        <ul id="cmdk-list" ref={listRef} role="listbox" className="max-h-[60vh] overflow-y-auto overscroll-contain p-2">
          {results.length === 0 && <li className="px-3 py-10 text-center text-sm text-slate-500">No results for “{q}”</li>}
          {results.map((it, i) => {
            const header = it.group !== lastGroup ? (lastGroup = it.group) : null
            const Icon = it.icon
            return (
              <li key={`${it.group}-${it.title}-${i}`} role="presentation">
                {header && <div className="px-3 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{header}</div>}
                <button
                  id={`cmdk-${i}`}
                  data-i={i}
                  role="option"
                  aria-selected={i === sel}
                  onMouseMove={() => setSel(i)}
                  onClick={() => it.run()}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${i === sel ? 'bg-indigo-50' : ''}`}
                >
                  <span className={`grid place-items-center w-8 h-8 rounded-lg shrink-0 ${i === sel ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}><Icon size={16} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-slate-900 truncate">{it.title}</span>
                    {it.sub && <span className="block text-xs text-slate-500 truncate">{it.sub}</span>}
                  </span>
                  {i === sel && <CornerDownLeft size={14} className="text-slate-400 shrink-0" aria-hidden />}
                </button>
              </li>
            )
          })}
        </ul>
        <div className="hidden sm:flex items-center gap-4 px-4 py-2.5 border-t border-slate-200 text-[11px] text-slate-400">
          <span><kbd className="font-semibold">↑↓</kbd> navigate</span><span><kbd className="font-semibold">Enter</kbd> open</span><span><kbd className="font-semibold">Esc</kbd> close</span>
        </div>
      </div>
    </div>
  )
}
