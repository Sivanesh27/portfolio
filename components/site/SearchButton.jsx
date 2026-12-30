'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { Search } from 'lucide-react'

// Palette code is only downloaded the first time it is opened.
const CommandPalette = dynamic(() => import('./CommandPalette'), { ssr: false })

export default function SearchButton() {
  const [open, setOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    const onKey = (e) => {
      const typing = e.target.closest?.('input, textarea, select, [contenteditable="true"]')
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setLoaded(true); setOpen((o) => !o) }
      else if (e.key === '/' && !typing) { e.preventDefault(); setLoaded(true); setOpen(true) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return (
    <>
      <button
        type="button"
        onClick={() => { setLoaded(true); setOpen(true) }}
        onMouseEnter={() => setLoaded(true)}
        aria-label="Search the site (Ctrl+K)"
        className="inline-flex items-center gap-2 h-9 rounded-full px-2.5 xl:pl-3 xl:pr-2 text-slate-500 hover:text-slate-900 hover:bg-white/70 transition-colors"
      >
        <Search size={17} />
        <kbd className="hidden xl:inline text-[10px] font-semibold px-1.5 py-0.5 rounded-md border border-slate-200 bg-white/70 text-slate-500">Ctrl K</kbd>
      </button>
      {loaded && <CommandPalette open={open} onClose={() => setOpen(false)} />}
    </>
  )
}
