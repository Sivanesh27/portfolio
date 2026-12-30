'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Github, ExternalLink, FileText, X, ChevronLeft, ChevronRight, ArrowUpRight, Star } from 'lucide-react'
import { TiltCard, SectionHeading, Reveal, EASE } from './effects'
import { colorFor, alpha, iconFor } from '@/lib/theme'
import { fileUrl } from '@/lib/api'
import Link from 'next/link'
import { projectSlug } from '@/lib/projects'
import { track } from '@/lib/track'
import { BookOpenText } from 'lucide-react'

const INITIAL = 6

export default function Projects({ projects = [] }) {
  const reduce = useReducedMotion()
  const items = useMemo(
    () => (Array.isArray(projects) ? projects : []).filter(Boolean).map((p, i) => ({ ...p, _color: colorFor(p, i), _i: i })),
    [projects],
  )
  const cats = useMemo(() => ['All', ...Array.from(new Set(items.map((p) => p.category).filter(Boolean)))], [items])
  const [cat, setCat] = useState('All')
  const [showAll, setShowAll] = useState(false)
  const [open, setOpen] = useState(null)

  const filtered = items
    .filter((p) => cat === 'All' || p.category === cat)
    .sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || a._i - b._i)
  const visible = showAll ? filtered : filtered.slice(0, INITIAL)
  const countFor = (c) => (c === 'All' ? items.length : items.filter((p) => p.category === c).length)

  return (
    <section id="projects" className="relative py-20 md:py-28 overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 dot-bg opacity-60" />
      <div aria-hidden className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[min(900px,120vw)] h-72 rounded-full bg-gradient-to-r from-indigo-200/40 via-sky-200/30 to-teal-200/40 blur-3xl" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading eyebrow="Selected work" title="Projects" highlight="& Builds" subtitle="Click any card for the full story, screenshots and links." />

        {cats.length > 1 && (
          <Reveal className="mb-10 -mx-4 px-4 overflow-x-auto no-scrollbar">
            <div role="tablist" aria-label="Filter projects by category" className="flex gap-1.5 w-max p-1.5 rounded-full glass-strong">
              {cats.map((c) => {
                const active = cat === c
                return (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => { setCat(c); setShowAll(false) }}
                    className={`relative px-4 py-2 rounded-full text-sm whitespace-nowrap transition-colors ${active ? 'text-white font-semibold' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    {active && (
                      <motion.span
                        layoutId="cat-pill"
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-indigo-600 via-sky-600 to-teal-600 shadow-lg shadow-indigo-500/25"
                        transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="relative inline-flex items-center gap-1.5">
                      {c}
                      <span className={`text-[10px] tabular-nums px-1.5 rounded-full ${active ? 'bg-white/25' : 'bg-slate-100 text-slate-500'}`}>{countFor(c)}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </Reveal>
        )}

        <motion.div layout={!reduce} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 grid-flow-dense">
          <AnimatePresence mode="popLayout">
            {visible.map((p, i) => {
              const wide = !!p.featured && cat === 'All' && i < 2
              return (
                <motion.div
                  key={(p.name || '') + p._i}
                  layout={!reduce}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.98 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, margin: '-60px' }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.55, ease: EASE, delay: reduce ? 0 : (i % 3) * 0.07 }}
                  className={`min-w-0 ${wide ? 'sm:col-span-2' : ''}`}
                >
                  <ProjectCard p={p} wide={wide} reduce={reduce} onOpen={() => setOpen(p)} />
                </motion.div>
              )
            })}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <p className="text-center text-slate-500 py-10">No projects in this category yet.</p>
        )}

        {filtered.length > INITIAL && (
          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="gradient-border gradient-border-hover relative px-6 py-3 rounded-full glass text-sm font-semibold text-slate-700 hover:text-slate-900 transition active:scale-95"
            >
              {showAll ? 'Show fewer' : `Show all ${filtered.length} projects`}
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>{open && <ProjectModal p={open} onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  )
}

function ProjectCard({ p, wide, reduce, onOpen }) {
  const Icon = iconFor(p)
  const cover = p.images?.[0]
  const tech = Array.isArray(p.tech) ? p.tech : []
  const max = wide ? 7 : 4
  const links = [
    p.github && { href: p.github, label: 'Source code', icon: Github },
    p.demo && { href: p.demo, label: 'Live demo', icon: ExternalLink },
    p.paper && { href: p.paper, label: 'Paper', icon: FileText },
  ].filter(Boolean)
  const stop = (e) => e.stopPropagation()

  return (
    <TiltCard
      color={p._color}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      aria-label={`${p.name || 'Project'}: open details`}
      onKeyDown={(e) => e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onOpen())}
      className="h-full cursor-pointer overflow-hidden flex flex-col border border-slate-200/80 shadow-sm hover:shadow-xl transition-shadow duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
    >
      <div className={`relative overflow-hidden ${wide ? 'h-48 sm:h-60' : 'h-40'}`} style={{ background: `linear-gradient(135deg, ${alpha(p._color, 0.24)}, ${alpha(p._color, 0.03)} 70%)` }}>
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={fileUrl(cover)} alt={p.name || 'Project cover'} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
        ) : (
          <>
            <div aria-hidden className="absolute inset-0 grid-bg opacity-70 fade-mask-radial" />
            <Icon aria-hidden className="absolute -right-4 -bottom-6 opacity-[0.12] group-hover:opacity-20 group-hover:scale-110 group-hover:-rotate-6 transition duration-700" size={wide ? 190 : 150} style={{ color: p._color }} />
            <div className="absolute left-5 bottom-4">
              <div className="text-3xl sm:text-4xl font-black tracking-tight" style={{ color: p._color }}>{p.metric}</div>
              <div className="text-xs text-slate-500">{p.metricLabel}</div>
            </div>
          </>
        )}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white/40 to-transparent" />
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
          <motion.span
            className="w-10 h-10 rounded-xl grid place-items-center backdrop-blur-md shadow-sm"
            style={{ background: alpha('#FFFFFF', 0.9), color: p._color }}
            whileHover={reduce ? undefined : { rotate: -8, scale: 1.12 }}
            transition={{ type: 'spring', stiffness: 400, damping: 15 }}
          >
            <Icon size={18} aria-hidden />
          </motion.span>
          {p.featured && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-full bg-white/90 shadow backdrop-blur-md text-amber-600">
              <Star size={11} fill="currentColor" aria-hidden /> Featured
            </span>
          )}
        </div>
      </div>

      <div className="relative p-5 sm:p-6 flex flex-col flex-1">
        <div className="flex flex-wrap items-center gap-2 mb-3 empty:hidden">
          {p.badge && (
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full" style={{ color: p._color, background: alpha(p._color, 0.1), border: `1px solid ${alpha(p._color, 0.25)}` }}>
              {p.badge}
            </span>
          )}
          {p.category && (
            <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-500">{p.category}</span>
          )}
        </div>
        <h3 className={`${wide ? 'text-xl sm:text-2xl' : 'text-lg'} font-bold tracking-tight text-slate-900 leading-snug break-words`}>{p.name}</h3>
        {p.subtitle && <p className="text-sm mt-0.5 font-medium" style={{ color: p._color }}>{p.subtitle}</p>}
        <p className={`mt-3 text-sm text-slate-500 leading-relaxed ${wide ? 'line-clamp-4' : 'line-clamp-3'}`}>{p.description}</p>
        {tech.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {tech.slice(0, max).map((t) => (
              <span key={t} className="text-[11px] px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-slate-600 transition-colors duration-300 group-hover:border-[color:var(--accent-line)] group-hover:bg-[color:var(--accent-soft)]">{t}</span>
            ))}
            {tech.length > max && (
              <span className="text-[11px] px-2 py-0.5 rounded-md text-slate-400">+{tech.length - max}</span>
            )}
          </div>
        )}
        <div className="mt-auto pt-5 flex items-center justify-between gap-3 text-sm">
          <span className="inline-flex items-center gap-1 font-medium text-slate-600 group-hover:text-slate-900 transition">
            Details <ArrowUpRight size={15} aria-hidden className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </span>
          {links.length > 0 && (
            <span className="flex gap-1 transition-all duration-300 sm:opacity-70 sm:translate-y-0.5 group-hover:opacity-100 group-hover:translate-y-0 focus-within:opacity-100 focus-within:translate-y-0">
              {links.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${l.label} for ${p.name || 'project'} (opens in new tab)`}
                  title={l.label}
                  onClick={stop}
                  onKeyDown={stop}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-[color:var(--accent)] hover:bg-[color:var(--accent-soft)] transition-colors"
                >
                  <l.icon size={16} aria-hidden />
                </a>
              ))}
            </span>
          )}
        </div>
      </div>
    </TiltCard>
  )
}

function ProjectModal({ p, onClose }) {
  const images = (p.images || []).filter(Boolean)
  const [idx, setIdx] = useState(0)
  const Icon = iconFor(p)

  useEffect(() => { track({ type: 'project', slug: projectSlug(p) }) }, [p])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setIdx((i) => (i + 1) % Math.max(images.length, 1))
      if (e.key === 'ArrowLeft') setIdx((i) => (i - 1 + images.length) % Math.max(images.length, 1))
    }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [onClose, images.length])

  const links = [
    p.demo && { href: p.demo, label: 'Live demo', icon: ExternalLink, primary: true },
    p.github && { href: p.github, label: 'Source code', icon: Github },
    p.paper && { href: p.paper, label: 'Paper', icon: FileText },
  ].filter(Boolean)

  return (
    <motion.div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={p.name}
        initial={{ y: 60, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
        className="relative w-full sm:max-w-3xl overscroll-contain max-h-[92svh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-slate-200 shadow-2xl"
      >
        <button onClick={onClose} aria-label="Close" className="absolute top-3 right-3 z-20 p-2 rounded-full bg-white/85 shadow backdrop-blur text-slate-700 hover:text-slate-900">
          <X size={20} />
        </button>

        {images.length > 0 ? (
          <div className="relative bg-slate-100">
            <AnimatePresence mode="wait">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <motion.img
                key={idx}
                src={fileUrl(images[idx])}
                alt={`${p.name} screenshot ${idx + 1}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full max-h-[52svh] object-contain mx-auto"
              />
            </AnimatePresence>
            {images.length > 1 && (
              <>
                <button aria-label="Previous image" onClick={() => setIdx((idx - 1 + images.length) % images.length)} className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/85 shadow text-slate-900"><ChevronLeft size={20} /></button>
                <button aria-label="Next image" onClick={() => setIdx((idx + 1) % images.length)} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/85 shadow text-slate-900"><ChevronRight size={20} /></button>
                <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5">
                  {images.map((_, i) => (
                    <button key={i} aria-label={`Image ${i + 1}`} onClick={() => setIdx(i)} className={`h-1.5 rounded-full transition-all ${i === idx ? 'w-6 bg-slate-900' : 'w-1.5 bg-slate-400'}`} />
                  ))}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="relative h-36 sm:h-44 overflow-hidden" style={{ background: `linear-gradient(135deg, ${alpha(p._color, 0.3)}, transparent)` }}>
            <div aria-hidden className="absolute inset-0 grid-bg" />
            <Icon aria-hidden size={200} className="absolute -right-6 -bottom-10 opacity-20" style={{ color: p._color }} />
          </div>
        )}

        <div className="p-6 sm:p-8">
          {p.badge && <div className="text-xs font-semibold mb-2" style={{ color: p._color }}>{p.badge}</div>}
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900">{p.name}</h3>
          <p className="text-slate-500 mt-1">{p.subtitle}</p>

          {links.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {links.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition ${l.primary ? 'btn-gradient shine' : 'glass text-slate-700 hover:bg-slate-100'}`}
                >
                  <l.icon size={15} /> {l.label}
                </a>
              ))}
            </div>
          )}

          <Link
            href={`/projects/${projectSlug(p)}`}
            className="mt-5 group flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition hover:shadow-md"
            style={{ borderColor: alpha(p._color, 0.35), background: alpha(p._color, 0.06) }}
          >
            <span className="flex items-center gap-2.5 text-sm font-semibold text-slate-900">
              <BookOpenText size={17} style={{ color: p._color }} /> Read the full case study
            </span>
            <ArrowUpRight size={17} className="text-slate-500 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          <div className="mt-6 space-y-3 text-slate-600 leading-relaxed text-[15px]">
            <p>{p.description}</p>
            {String(p.details || '').split('\n').filter(Boolean).map((para, i) => <p key={i}>{para}</p>)}
          </div>

          {p.highlights?.length > 0 && (
            <div className="mt-6 grid sm:grid-cols-2 gap-2.5">
              {p.highlights.map((h) => (
                <div key={h} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: p._color }} />
                  {h}
                </div>
              ))}
            </div>
          )}

          {p.tech?.length > 0 && (
            <div className="mt-6">
              <div className="text-[11px] tracking-[0.25em] text-slate-400 mb-2">BUILT WITH</div>
              <div className="flex flex-wrap gap-2">
                {p.tech.map((t) => (
                  <span key={t} className="text-xs px-2.5 py-1 rounded-lg" style={{ color: p._color, background: alpha(p._color, 0.08), border: `1px solid ${alpha(p._color, 0.2)}` }}>{t}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
