'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useMotionValueEvent, useReducedMotion } from 'framer-motion'
import { Menu, X, FileDown, ArrowUpRight } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { Magnetic, EASE } from './effects'
import ThemeToggle from './ThemeToggle'
import SearchButton from './SearchButton'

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

const listVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.08 } },
}
const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
}

export default function Navbar({ name = '', resumeUrl = '/resume' }) {
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)
  const reduce = useReducedMotion()
  const pathname = usePathname() || '/'
  const onHome = pathname === '/'
  const hrefFor = (l) => l.page || (onHome ? `#${l.id}` : `/#${l.id}`)
  const isActive = (l) => (l.page ? pathname.startsWith(l.page) : onHome && active === l.id)

  const { scrollY } = useScroll()
  const lastY = useRef(0)

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = lastY.current
    lastY.current = y
    setScrolled(y > 20)
    if (y < 120) setHidden(false)
    else if (y > prev + 4) setHidden(true)
    else if (y < prev - 4) setHidden(false)
  })

  useEffect(() => {
    const y = typeof window !== 'undefined' ? window.scrollY : 0
    lastY.current = y
    setScrolled(y > 20)
    if (typeof IntersectionObserver === 'undefined') return undefined
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          setActive(e.target.id === 'top' ? '' : e.target.id)
        }),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ;['top', ...NAV.map((n) => n.id)].forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    if (!open) return () => { document.body.style.overflow = '' }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  const initials = String(name || '').split(' ').filter(Boolean).map((w) => w[0]).join('').slice(0, 3).toUpperCase() || 'KSS'
  const showBar = !hidden || open
  const spring = reduce ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 34 }

  return (
    <>
      <motion.header
        className="fixed top-0 inset-x-0 z-50 px-3 sm:px-4 pointer-events-none"
        initial={false}
        onFocusCapture={() => setHidden(false)}
        animate={{ y: showBar ? 0 : -110, opacity: showBar ? 1 : 0 }}
        transition={reduce ? { duration: 0 } : { duration: 0.35, ease: EASE }}
      >
        <nav
          aria-label="Primary"
          className={`pointer-events-auto mx-auto flex items-center justify-between gap-3 rounded-full transition-[max-width,margin,padding,background-color,box-shadow,border-color] duration-500 ease-out ${
            scrolled
              ? 'mt-2 sm:mt-3 max-w-5xl h-14 px-3 sm:px-4 glass-strong border border-white/60 shadow-lg shadow-indigo-500/5'
              : 'mt-0 sm:mt-2 max-w-7xl h-16 px-2 sm:px-4 bg-transparent border border-transparent'
          }`}
        >
          <a
            href={onHome ? '#top' : '/'}
            className="group relative shrink-0 inline-flex items-center gap-2 rounded-full pl-1 pr-2 py-1"
            aria-label="Back to top"
          >
            <span className="relative grid place-items-center h-9 w-9 rounded-full bg-gradient-to-br from-indigo-600 via-sky-600 to-teal-600 text-white text-xs font-black tracking-tight shadow-md shadow-indigo-500/25 transition-transform duration-300 group-hover:rotate-[8deg] group-hover:scale-105">
              {initials}
            </span>
            <span className="hidden sm:inline font-black text-lg tracking-tight text-gradient">{initials}.</span>
          </a>

          <div className="hidden lg:flex items-center gap-0.5 p-1 rounded-full bg-white/50 border border-slate-200/70">
            {NAV.map((l) => {
              const on = isActive(l)
              return (
                <a
                  key={l.id}
                  href={hrefFor(l)}
                  aria-current={on ? (l.page ? 'page' : 'location') : undefined}
                  className={`relative px-3.5 py-1.5 text-sm font-medium rounded-full transition-colors ${
                    on ? 'text-indigo-700' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {on && (
                    <motion.span
                      layoutId="nav-pill"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-white shadow-sm ring-1 ring-indigo-100"
                      transition={spring}
                    />
                  )}
                  <span className="relative">{l.label}</span>
                </a>
              )
            })}
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <SearchButton />
            <ThemeToggle />
            <Magnetic className="hidden sm:inline-block">
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gradient shine inline-flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-full"
              >
                <FileDown size={15} aria-hidden="true" /> Resume
              </a>
            </Magnetic>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="lg:hidden p-2 rounded-full text-slate-700 hover:bg-white/70 transition-colors"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <Menu size={22} />
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-0 z-[70] lg:hidden overflow-y-auto bg-white/90 backdrop-blur-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.25 }}
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" />
              <div className="absolute bottom-0 -left-24 h-72 w-72 rounded-full bg-teal-400/20 blur-3xl" />
            </div>

            <div className="relative h-16 px-4 flex items-center justify-between">
              <span className="font-black text-lg text-gradient">{initials}.</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-2 rounded-full text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="Close menu"
              >
                <X size={24} />
              </button>
            </div>

            <motion.nav
              aria-label="Mobile"
              className="relative px-6 pt-4 pb-10 flex flex-col"
              variants={reduce ? undefined : listVariants}
              initial={reduce ? false : 'hidden'}
              animate="show"
            >
              {NAV.map((l, i) => {
                const on = isActive(l)
                return (
                  <motion.a
                    key={l.id}
                    variants={reduce ? undefined : itemVariants}
                    href={hrefFor(l)}
                    onClick={() => setOpen(false)}
                    aria-current={on ? (l.page ? 'page' : 'location') : undefined}
                    className="group flex items-center justify-between gap-4 py-3.5 border-b border-slate-200/80"
                  >
                    <span className="flex items-baseline gap-3 min-w-0">
                      <span className="text-xs font-mono text-slate-400 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                      <span className={`text-2xl sm:text-3xl font-bold tracking-tight truncate ${on ? 'text-gradient' : 'text-slate-800'}`}>
                        {l.label}
                      </span>
                    </span>
                    <ArrowUpRight
                      size={20}
                      aria-hidden="true"
                      className="shrink-0 text-slate-400 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-600"
                    />
                  </motion.a>
                )
              })}
              <motion.a
                variants={reduce ? undefined : itemVariants}
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gradient shine mt-8 inline-flex items-center justify-center gap-2 font-semibold px-5 py-3 rounded-full"
              >
                <FileDown size={16} aria-hidden="true" /> Download Resume
              </motion.a>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
