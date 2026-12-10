'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Github, ExternalLink, FileText, X, ChevronLeft, ChevronRight, ArrowUpRight, Star } from 'lucide-react'
import { TiltCard, SectionHeading, Reveal } from './effects'
import { colorFor, alpha, iconFor } from '@/lib/theme'
import { fileUrl } from '@/lib/api'

const INITIAL = 6

export default function Projects({ projects = [] }) {
  const items = useMemo(
    () => projects.map((p, i) => ({ ...p, _color: colorFor(p, i), _i: i })),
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

  return (
    <section id="projects" className="relative py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading eyebrow="SELECTED WORK" title="Projects" accent="& Builds" sub="Click any card for the full story, screenshots and links." />

        <Reveal className="mb-8 -mx-4 px-4 overflow-x-auto no-scrollbar">
          <div className="flex gap-2 w-max">
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => { setCat(c); setShowAll(false) }}
                className={`relative px-4 py-2 rounded-full text-sm whitespace-nowrap transition ${cat === c ? 'text-white font-semibold' : 'text-slate-500 hover:text-slate-900 glass'}`}
              >
                {cat === c && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-gradient-to-r from-indigo-600 to-teal-600" />}
                <span className="relative">{c}</span>
              </button>
            ))}
          </div>
        </Reveal>

        <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 grid-flow-dense">
          <AnimatePresence mode="popLayout">
            {visible.map((p) => (
              <motion.div
                key={p.name + p._i}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className={p.featured && cat === 'All' && p === visible[0] ? 'sm:col-span-2' : ''}
              >
                <ProjectCard p={p} wide={p.featured && cat === 'All' && p === visible[0]} onOpen={() => setOpen(p)} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length > INITIAL && (
          <div className="mt-10 text-center">
            <button onClick={() => setShowAll((v) => !v)} className="px-6 py-3 rounded-full glass text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition">
              {showAll ? 'Show fewer' : `Show all ${filtered.length} projects`}
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>{open && <ProjectModal p={open} onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  )
}

function ProjectCard({ p, wide, onOpen }) {
  const Icon = iconFor(p)
  const cover = p.images?.[0]
  return (
    <TiltCard
      color={p._color}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onOpen())}
      className="h-full cursor-pointer overflow-hidden flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
    >
      <div className={`relative overflow-hidden ${wide ? 'h-48 sm:h-56' : 'h-40'}`} style={{ background: `linear-gradient(135deg, ${alpha(p._color, 0.22)}, ${alpha(p._color, 0.03)} 70%)` }}>
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={fileUrl(cover)} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
        ) : (
          <>
            <div aria-hidden className="absolute inset-0 grid-bg opacity-70" />
            <Icon aria-hidden className="absolute -right-4 -bottom-6 opacity-[0.12] group-hover:opacity-20 group-hover:scale-110 transition duration-700" size={wide ? 190 : 150} style={{ color: p._color }} />
            <div className="absolute left-5 bottom-4">
              <div className="text-3xl sm:text-4xl font-black" style={{ color: p._color }}>{p.metric}</div>
              <div className="text-xs text-slate-500">{p.metricLabel}</div>
            </div>
          </>
        )}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
          <span className="w-9 h-9 rounded-xl grid place-items-center backdrop-blur-md" style={{ background: alpha('#FFFFFF', 0.9), color: p._color }}>
            <Icon size={18} />
          </span>
          {p.featured && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-full bg-white/85 shadow backdrop-blur-md text-amber-600">
              <Star size={11} fill="currentColor" /> Featured
            </span>
          )}
        </div>
      </div>

      <div className="relative p-5 flex flex-col flex-1">
        {p.badge && (
          <span className="self-start text-[11px] font-semibold px-2.5 py-1 rounded-full mb-3" style={{ color: p._color, background: alpha(p._color, 0.1), border: `1px solid ${alpha(p._color, 0.25)}` }}>
            {p.badge}
          </span>
        )}
        <h3 className="text-lg font-bold text-slate-900 leading-snug">{p.name}</h3>
        <p className="text-sm mt-0.5" style={{ color: p._color }}>{p.subtitle}</p>
        <p className="mt-3 text-sm text-slate-500 leading-relaxed line-clamp-3">{p.description}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {(p.tech || []).slice(0, wide ? 7 : 4).map((t) => (
            <span key={t} className="text-[11px] px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-slate-500">{t}</span>
          ))}
        </div>
        <div className="mt-auto pt-5 flex items-center justify-between text-sm">
          <span className="inline-flex items-center gap-1 text-slate-600 group-hover:text-slate-900 transition">
            Details <ArrowUpRight size={15} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </span>
          <span className="flex gap-3 text-slate-400">
            {p.github && <Github size={16} />}
            {p.demo && <ExternalLink size={16} />}
            {p.paper && <FileText size={16} />}
          </span>
        </div>
      </div>
    </TiltCard>
  )
}

function ProjectModal({ p, onClose }) {
  const images = (p.images || []).filter(Boolean)
  const [idx, setIdx] = useState(0)
  const Icon = iconFor(p)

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
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full sm:max-w-3xl max-h-[92svh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-slate-200 shadow-2xl"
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
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition ${l.primary ? 'text-white bg-gradient-to-r from-indigo-600 to-teal-600' : 'glass text-slate-700 hover:bg-slate-100'}`}
                >
                  <l.icon size={15} /> {l.label}
                </a>
              ))}
            </div>
          )}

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
