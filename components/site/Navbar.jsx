'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, FileDown } from 'lucide-react'
import { usePathname } from 'next/navigation'

export const NAV = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'research', label: 'Research' },
  { id: 'skills', label: 'Skills' },
  { id: 'awards', label: 'Awards' },
  { id: 'blog', label: 'Blog', page: '/blog' },
  { id: 'contact', label: 'Contact' },
]

export default function Navbar({ name = '', resumeUrl = '/resume' }) {
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)
  const pathname = usePathname() || '/'
  const onHome = pathname === '/'
  const hrefFor = (l) => l.page || (onHome ? `#${l.id}` : `/#${l.id}`)
  const isActive = (l) => (l.page ? pathname.startsWith(l.page) : onHome && active === l.id)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    NAV.forEach(({ id }) => { const el = document.getElementById(id); if (el) io.observe(el) })
    return () => { window.removeEventListener('scroll', onScroll); io.disconnect() }
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  const initials = name.split(' ').filter(Boolean).map((w) => w[0]).join('').slice(0, 3).toUpperCase() || 'KSS'

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled ? 'bg-white/80 backdrop-blur-xl border-b border-slate-200' : 'bg-transparent'
        }`}
      >
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href={onHome ? '#top' : '/'} className="font-black text-lg tracking-tight text-gradient shrink-0" aria-label="Back to top">
            {initials}.
          </a>

          <div className="hidden lg:flex items-center gap-1 p-1 rounded-full glass">
            {NAV.map((l) => (
              <a
                key={l.id}
                href={hrefFor(l)}
                className={`relative px-3.5 py-1.5 text-sm rounded-full transition-colors ${
                  isActive(l) ? 'text-slate-900' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {isActive(l) && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-slate-100 border border-slate-200"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative">{l.label}</span>
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-full text-white bg-gradient-to-r from-indigo-600 to-teal-600 hover:brightness-110 transition"
            >
              <FileDown size={15} /> Resume
            </a>
            <button
              onClick={() => setOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[70] lg:hidden bg-white/95 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="h-16 px-4 flex items-center justify-between">
              <span className="font-black text-lg text-gradient">{initials}.</span>
              <button onClick={() => setOpen(false)} className="p-2 rounded-lg text-slate-700" aria-label="Close menu">
                <X size={24} />
              </button>
            </div>
            <div className="px-6 pt-6 flex flex-col gap-1">
              {NAV.map((l, i) => (
                <motion.a
                  key={l.id}
                  href={hrefFor(l)}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i }}
                  className={`py-3 text-2xl font-bold border-b border-slate-200 ${isActive(l) ? 'text-gradient' : 'text-slate-700'}`}
                >
                  {l.label}
                </motion.a>
              ))}
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center justify-center gap-2 font-semibold px-5 py-3 rounded-full text-white bg-gradient-to-r from-indigo-600 to-teal-600"
              >
                <FileDown size={16} /> Download Resume
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
