'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, FileDown } from 'lucide-react'

export const NAV = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'research', label: 'Research' },
  { id: 'skills', label: 'Skills' },
  { id: 'awards', label: 'Awards' },
  { id: 'contact', label: 'Contact' },
]

export default function Navbar({ name = '', resumeUrl = '/resume' }) {
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)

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
          scrolled ? 'bg-[#0B0F19]/80 backdrop-blur-xl border-b border-white/[0.06]' : 'bg-transparent'
        }`}
      >
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="#top" className="font-black text-lg tracking-tight text-gradient shrink-0" aria-label="Back to top">
            {initials}.
          </a>

          <div className="hidden lg:flex items-center gap-1 p-1 rounded-full glass">
            {NAV.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                className={`relative px-3.5 py-1.5 text-sm rounded-full transition-colors ${
                  active === l.id ? 'text-white' : 'text-white/55 hover:text-white'
                }`}
              >
                {active === l.id && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-white/[0.08] border border-white/10"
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
              className="hidden sm:inline-flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-full text-[#0B0F19] bg-gradient-to-r from-cyan-300 to-violet-400 hover:brightness-110 transition"
            >
              <FileDown size={15} /> Resume
            </a>
            <button
              onClick={() => setOpen(true)}
              className="lg:hidden p-2 rounded-lg text-white/80 hover:bg-white/5"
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
            className="fixed inset-0 z-[70] lg:hidden bg-[#0B0F19]/95 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="h-16 px-4 flex items-center justify-between">
              <span className="font-black text-lg text-gradient">{initials}.</span>
              <button onClick={() => setOpen(false)} className="p-2 rounded-lg text-white/80" aria-label="Close menu">
                <X size={24} />
              </button>
            </div>
            <div className="px-6 pt-6 flex flex-col gap-1">
              {NAV.map((l, i) => (
                <motion.a
                  key={l.id}
                  href={`#${l.id}`}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i }}
                  className={`py-3 text-2xl font-bold border-b border-white/5 ${active === l.id ? 'text-gradient' : 'text-white/80'}`}
                >
                  {l.label}
                </motion.a>
              ))}
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center justify-center gap-2 font-semibold px-5 py-3 rounded-full text-[#0B0F19] bg-gradient-to-r from-cyan-300 to-violet-400"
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
