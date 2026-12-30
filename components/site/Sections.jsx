'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  GraduationCap, MapPin, ChevronDown, BookOpen, ExternalLink, Users, Feather, Mail, Linkedin, Github,
  Copy, Check, ArrowUp, Briefcase, Sparkles, X, ChevronLeft, ChevronRight, Image as ImageIcon, Languages,
} from 'lucide-react'
import {
  TiltCard, SectionHeading, Reveal, Counter, Stagger, StaggerItem, Magnetic, Aurora, Marquee, ScrollLine, EASE,
} from './effects'
import { colorFor, alpha, awardIcon } from '@/lib/theme'
import ContactForm from './ContactForm'
import { fileUrl } from '@/lib/api'

const list = (a) => (Array.isArray(a) ? a : [])

/* ------------------------------------------------------------------ About */
export function About({ profile = {}, stats = [], education = [] }) {
  return (
    <section id="about" className="relative py-20 md:py-28">
      <div aria-hidden className="pointer-events-none absolute inset-0 dot-bg opacity-60" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading eyebrow="About me" title="Engineering" highlight="healthcare intelligence" />

        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-4 sm:gap-6">
          <Reveal className="h-full">
            <TiltCard color="#4F46E5" max={3} className="gradient-border-hover p-6 sm:p-8 h-full overflow-hidden">
              <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-indigo-100/60 blur-3xl" />
              <p className="relative text-slate-600 leading-[1.85] text-[15px] sm:text-base">{profile?.about}</p>
              <div className="relative mt-6 flex flex-wrap gap-2 text-xs">
                {profile?.location && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 border border-slate-200 text-slate-600">
                    <MapPin size={12} />{profile.location}
                  </span>
                )}
                {profile?.availability && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">
                    <span aria-hidden className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60 animate-ping" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    </span>
                    {profile.availability}
                  </span>
                )}
                {profile?.languages && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 border border-slate-200 text-slate-600">
                    <Languages size={12} />{profile.languages}
                  </span>
                )}
              </div>
            </TiltCard>
          </Reveal>

          <Stagger className="grid gap-4">
            {list(education).map((e, i) => {
              const c = colorFor(e, i + 1)
              return (
                <StaggerItem key={(e?.institution || '') + i}>
                  <TiltCard color={c} max={4} className="p-5 sm:p-6">
                    <div className="relative flex gap-4">
                      <motion.span
                        whileHover={{ rotate: -8, scale: 1.08 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                        className="w-11 h-11 shrink-0 rounded-xl grid place-items-center"
                        style={{ background: alpha(c, 0.12), color: c }}
                      >
                        <GraduationCap size={20} />
                      </motion.span>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-slate-400">{e?.period}</div>
                        <h3 className="font-bold text-slate-900 leading-snug break-words">{e?.institution}</h3>
                        <p className="text-sm text-slate-500">{e?.degree}</p>
                        {e?.score && (
                          <p className="inline-block text-xs font-semibold mt-2 px-2.5 py-1 rounded-full" style={{ color: c, background: alpha(c, 0.1) }}>{e.score}</p>
                        )}
                        {list(e?.details).map((d, j) => <p key={j} className="text-xs text-slate-500 mt-1">{d}</p>)}
                      </div>
                    </div>
                  </TiltCard>
                </StaggerItem>
              )
            })}
          </Stagger>
        </div>

        {list(stats).length > 0 && (
          <Stagger className="mt-4 sm:mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4" gap={0.06}>
            {list(stats).map((s, i) => {
              const c = colorFor(s, i)
              return (
                <StaggerItem key={(s?.label || '') + i} className="h-full">
                  <TiltCard color={c} className="p-4 sm:p-5 h-full overflow-hidden">
                    <div aria-hidden className="absolute inset-x-0 top-0 h-1 opacity-80" style={{ background: `linear-gradient(90deg, ${c}, ${alpha(c, 0)})` }} />
                    <div className="relative text-2xl sm:text-3xl font-black tracking-tight" style={{ color: c }}>
                      <Counter value={s?.value} suffix={s?.suffix} />
                    </div>
                    <div className="relative text-xs sm:text-sm font-semibold text-slate-700 mt-1">{s?.label}</div>
                    <div className="relative text-[11px] text-slate-400 mt-0.5">{s?.sublabel}</div>
                  </TiltCard>
                </StaggerItem>
              )
            })}
          </Stagger>
        )}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- Experience */
export function Experience({ experience = [] }) {
  const [open, setOpen] = useState(0)
  const reduce = useReducedMotion()
  return (
    <section id="experience" className="relative py-20 md:py-28 overflow-x-clip">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <SectionHeading eyebrow="Where I've worked" title="Experience" align="center" />
        <div className="relative">
          <ScrollLine className="left-[15px] md:left-1/2 md:-translate-x-1/2 top-2 bottom-2" />
          <div className="space-y-6 md:space-y-10">
            {list(experience).map((e, i) => {
              const c = colorFor(e, i)
              const isOpen = open === i
              const right = i % 2 === 1
              const points = list(e?.points)
              return (
                <Reveal
                  key={(e?.company || '') + i}
                  x={reduce ? 0 : right ? 30 : -30}
                  y={12}
                  className={`relative pl-11 md:pl-0 md:w-[calc(50%_-_2.5rem)] ${right ? 'md:ml-auto' : ''}`}
                >
                  <span
                    aria-hidden
                    className={`absolute top-7 left-[8px] ${right ? 'md:-left-12' : 'md:left-auto md:-right-12'} w-4 h-4 rounded-full border-[3px] bg-[#FAFAF8]`}
                    style={{ borderColor: c, boxShadow: `0 0 16px ${alpha(c, 0.6)}` }}
                  >
                    {i === 0 && <span className="absolute -inset-[3px] rounded-full animate-ping opacity-40" style={{ background: c }} />}
                  </span>
                  <TiltCard color={c} max={2} className="overflow-hidden">
                    <div aria-hidden className="absolute left-0 top-0 bottom-0 w-1" style={{ background: `linear-gradient(180deg, ${c}, ${alpha(c, 0.1)})` }} />
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      aria-expanded={isOpen}
                      className="relative w-full text-left p-5 sm:p-6 flex items-start gap-4 rounded-2xl"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                          <span className="font-medium">{e?.period}</span>
                          {e?.type && <span className="px-2 py-0.5 rounded-full font-medium" style={{ color: c, background: alpha(c, 0.1) }}>{e.type}</span>}
                          {i === 0 && /present/i.test(e?.period || '') && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                              <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />Current
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1.5 text-lg sm:text-xl font-bold tracking-tight text-slate-900 break-words">{e?.role}</h3>
                        <p className="text-sm font-medium break-words" style={{ color: c }}>
                          <Briefcase size={13} className="inline -mt-0.5 mr-1" />{e?.company}
                          {e?.location && <span className="text-slate-400 font-normal"> · {e.location}</span>}
                        </p>
                      </div>
                      {points.length > 0 && (
                        <motion.span
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                          className="mt-1 shrink-0 w-8 h-8 rounded-full grid place-items-center text-slate-500"
                          style={{ background: alpha(c, 0.08) }}
                        >
                          <ChevronDown size={16} />
                        </motion.span>
                      )}
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && points.length > 0 && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
                          className="relative overflow-hidden px-5 sm:px-6"
                        >
                          <ul className="pb-5 space-y-2 border-t border-slate-100 pt-4">
                            {points.map((pt, j) => (
                              <motion.li
                                key={j}
                                initial={reduce ? false : { opacity: 0, x: -8 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: reduce ? 0 : 0.04 * j, duration: 0.35, ease: EASE }}
                                className="flex gap-2.5 text-sm text-slate-600 leading-relaxed"
                              >
                                <span aria-hidden className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: c }} />{pt}
                              </motion.li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </TiltCard>
                </Reveal>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

/* --------------------------------------------------------------- Research */
const STATUS_COLOR = { published: '#059669', accepted: '#4F46E5', registered: '#D97706' }

export function Research({ publications = [] }) {
  return (
    <section id="research" className="relative py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading eyebrow="Research output" title="Publications" highlight="& IP" />
        <Stagger className="grid md:grid-cols-2 gap-4">
          {list(publications).map((p, i) => {
            const c = colorFor(p, i)
            const sc = STATUS_COLOR[String(p?.status).toLowerCase()] || c
            const Wrap = p?.link ? 'a' : 'div'
            return (
              <StaggerItem key={(p?.title || '') + i} className="h-full">
                <Wrap
                  {...(p?.link ? { href: p.link, target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="group/pub block h-full rounded-2xl"
                >
                  <TiltCard color={c} max={3} className="p-5 sm:p-6 h-full overflow-hidden">
                    <div className="relative flex items-start gap-4">
                      <span
                        className="w-11 h-11 shrink-0 rounded-xl grid place-items-center transition-transform duration-300 group-hover/pub:scale-110 group-hover/pub:-rotate-6"
                        style={{ background: alpha(c, 0.12), color: c }}
                      >
                        <BookOpen size={18} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs mb-2">
                          {p?.status && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-semibold capitalize" style={{ color: sc, background: alpha(sc, 0.12), border: `1px solid ${alpha(sc, 0.25)}` }}>
                              <span aria-hidden className="w-1.5 h-1.5 rounded-full" style={{ background: sc }} />
                              {p.status}
                            </span>
                          )}
                          <span className="text-slate-400">{p?.year}</span>
                        </div>
                        <h3 className="font-semibold text-slate-900 leading-snug break-words">{p?.title}</h3>
                        <p className="text-sm text-slate-500 mt-1.5">{p?.venue}</p>
                      </div>
                      {p?.link && (
                        <span className="shrink-0 w-8 h-8 rounded-full grid place-items-center bg-slate-50 text-slate-400 transition-all duration-300 group-hover/pub:text-slate-900 group-hover/pub:bg-white group-hover/pub:shadow group-hover/pub:-translate-y-0.5 group-hover/pub:translate-x-0.5">
                          <ExternalLink size={15} />
                        </span>
                      )}
                    </div>
                    <div aria-hidden className="absolute left-0 bottom-0 h-0.5 w-full origin-left scale-x-0 transition-transform duration-500 group-hover/pub:scale-x-100" style={{ background: `linear-gradient(90deg, ${c}, ${alpha(c, 0)})` }} />
                  </TiltCard>
                </Wrap>
              </StaggerItem>
            )
          })}
        </Stagger>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------- Skills */
function SkillPill({ s, c }) {
  return (
    <span
      className="inline-flex items-center gap-2 whitespace-nowrap text-sm sm:text-base font-semibold px-4 py-2 rounded-full bg-white/80 border text-slate-700 shadow-sm"
      style={{ borderColor: alpha(c, 0.25) }}
    >
      <span aria-hidden className="w-1.5 h-1.5 rounded-full" style={{ background: c }} />
      {s}
    </span>
  )
}

export function Skills({ skills = [] }) {
  const tagged = list(skills).flatMap((g, i) => list(g?.items).map((s) => ({ s, c: colorFor(g, i) })))
  const half = Math.ceil(tagged.length / 2)
  const rowA = tagged.slice(0, half)
  const rowB = tagged.length > 1 ? tagged.slice(half) : tagged
  return (
    <section id="skills" className="relative py-20 md:py-28 overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 grid-bg fade-mask-radial opacity-50" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading eyebrow="Toolbox" title="Tech" highlight="Stack" />
        <Stagger className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4" gap={0.06}>
          {list(skills).map((g, i) => {
            const c = colorFor(g, i)
            const items = list(g?.items)
            return (
              <StaggerItem key={(g?.title || '') + i} className="h-full">
                <TiltCard color={c} className="p-5 sm:p-6 h-full">
                  <div className="relative flex items-center gap-2 mb-4">
                    <span aria-hidden className="w-2.5 h-2.5 rounded-full" style={{ background: c, boxShadow: `0 0 12px ${c}` }} />
                    <h3 className="font-semibold text-slate-900">{g?.title}</h3>
                    <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-full" style={{ color: c, background: alpha(c, 0.1) }}>{items.length}</span>
                  </div>
                  <div className="relative flex flex-wrap gap-2">
                    {items.map((s, j) => (
                      <motion.span
                        key={String(s) + j}
                        whileHover={{ y: -3, scale: 1.04 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                        className="text-sm px-3 py-1.5 rounded-lg text-slate-700"
                        style={{ background: alpha(c, 0.08), border: `1px solid ${alpha(c, 0.2)}` }}
                      >
                        {s}
                      </motion.span>
                    ))}
                  </div>
                </TiltCard>
              </StaggerItem>
            )
          })}
        </Stagger>
      </div>
      {tagged.length > 0 && (
        <div className="relative mt-14 space-y-4" aria-label="All skills">
          <Marquee speed={45} gap="0.75rem">
            {rowA.map((t, i) => <SkillPill key={`a${i}`} s={t.s} c={t.c} />)}
          </Marquee>
          <Marquee speed={50} reverse gap="0.75rem">
            {rowB.map((t, i) => <SkillPill key={`b${i}`} s={t.s} c={t.c} />)}
          </Marquee>
        </div>
      )}
    </section>
  )
}

/* ----------------------------------------------------------------- Awards */
function Lightbox({ images, title, onClose }) {
  const [idx, setIdx] = useState(0)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setIdx((i) => (i + 1) % images.length)
      if (e.key === 'ArrowLeft') setIdx((i) => (i - 1 + images.length) % images.length)
    }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [images.length, onClose])
  return (
    <motion.div className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ scale: 0.96, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, opacity: 0 }} transition={{ ease: EASE, duration: 0.4 }} className="relative w-full max-w-4xl rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden" role="dialog" aria-modal="true" aria-label={title}>
        <button onClick={onClose} aria-label="Close" className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/85 shadow text-slate-700 hover:text-slate-900"><X size={20} /></button>
        <div className="relative bg-slate-100">
          <AnimatePresence mode="wait" initial={false}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <motion.img
              key={idx}
              src={fileUrl(images[idx])}
              alt={`${title} ${idx + 1}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="w-full max-h-[75svh] object-contain mx-auto"
            />
          </AnimatePresence>
          {images.length > 1 && (
            <>
              <button aria-label="Previous image" onClick={() => setIdx((idx - 1 + images.length) % images.length)} className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/85 shadow text-slate-900"><ChevronLeft size={20} /></button>
              <button aria-label="Next image" onClick={() => setIdx((idx + 1) % images.length)} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/85 shadow text-slate-900"><ChevronRight size={20} /></button>
            </>
          )}
        </div>
        <div className="px-5 py-3 text-sm font-semibold text-slate-900 flex justify-between gap-3"><span>{title}</span>{images.length > 1 && <span className="text-slate-400 font-normal shrink-0">{idx + 1} / {images.length}</span>}</div>
      </motion.div>
    </motion.div>
  )
}

export function Awards({ achievements = [], leadership = [], books = [] }) {
  const [gallery, setGallery] = useState(null)
  const close = () => setGallery(null)
  return (
    <section id="awards" className="relative py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading eyebrow="Recognition" title="Achievements" highlight="& Leadership" />
        <Stagger className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4" gap={0.06}>
          {list(achievements).map((a, i) => {
            const c = colorFor(a, i)
            const Icon = awardIcon(a)
            const imgs = list(a?.images).filter(Boolean)
            const openIt = () => setGallery({ images: imgs, title: a?.title })
            return (
              <StaggerItem key={(a?.title || '') + i} className="h-full">
                <TiltCard
                  color={c}
                  className={`h-full overflow-hidden flex flex-col ${imgs.length ? 'cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500' : ''}`}
                  {...(imgs.length ? {
                    onClick: openIt,
                    role: 'button',
                    tabIndex: 0,
                    'aria-label': `${a?.title || 'Achievement'}: view ${imgs.length} photo${imgs.length > 1 ? 's' : ''}`,
                    onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openIt() } },
                  } : {})}
                >
                  {imgs.length > 0 && (
                    <div className="relative h-36 overflow-hidden" style={{ background: alpha(c, 0.1) }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={fileUrl(imgs[0])} alt={a?.title || ''} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-slate-900/30 to-transparent" />
                      {imgs.length > 1 && <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-white/90 shadow text-slate-700"><ImageIcon size={11} /> {imgs.length}</span>}
                    </div>
                  )}
                  <div className="relative p-5 flex-1">
                    <div className="flex items-center justify-between mb-4">
                      <span
                        className="w-11 h-11 rounded-xl grid place-items-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6"
                        style={{ background: `linear-gradient(135deg, ${alpha(c, 0.18)}, ${alpha(c, 0.06)})`, color: c }}
                      >
                        <Icon size={19} />
                      </span>
                      {a?.year && <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-50 border border-slate-200 text-slate-500">{a.year}</span>}
                    </div>
                    <h3 className="font-bold text-slate-900 leading-snug break-words">{a?.title}</h3>
                    <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{a?.detail}</p>
                  </div>
                </TiltCard>
              </StaggerItem>
            )
          })}
        </Stagger>
        <AnimatePresence>{gallery && <Lightbox {...gallery} onClose={close} />}</AnimatePresence>

        {(list(leadership).length > 0 || list(books).length > 0) && (
          <div className="mt-6 grid lg:grid-cols-2 gap-4">
            {list(leadership).length > 0 && (
              <Reveal className="h-full">
                <TiltCard color="#7C3AED" max={3} className="p-5 sm:p-6 h-full">
                  <div className="relative flex items-center gap-2 text-[11px] font-semibold tracking-[0.25em] text-violet-600 mb-5">
                    <Users size={14} /> LEADERSHIP
                  </div>
                  <ul className="relative space-y-2">
                    {list(leadership).map((l, i) => (
                      <li key={i} className="group/li flex items-start gap-3 p-2.5 -mx-2.5 rounded-xl transition-colors hover:bg-violet-50/70">
                        <span aria-hidden className="mt-1.5 w-2 h-2 rounded-full bg-violet-500 shrink-0 transition-transform group-hover/li:scale-150" />
                        <div className="min-w-0"><div className="font-semibold text-slate-900 text-sm">{l?.role}</div><div className="text-xs text-slate-500">{l?.org}</div></div>
                      </li>
                    ))}
                  </ul>
                </TiltCard>
              </Reveal>
            )}
            {list(books).length > 0 && (
              <Reveal delay={0.08} className="h-full">
                <TiltCard color="#DB2777" max={3} className="p-5 sm:p-6 h-full">
                  <div className="relative flex items-center gap-2 text-[11px] font-semibold tracking-[0.25em] text-pink-600 mb-5">
                    <Feather size={14} /> BEYOND CODE · AUTHOR
                  </div>
                  <ul className="relative flex flex-wrap gap-2.5">
                    {list(books).map((b, i) => (
                      <motion.li
                        key={i}
                        whileHover={{ y: -3 }}
                        transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                        className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-2xl bg-pink-50/60 border border-pink-100 max-w-full"
                      >
                        <BookOpen size={15} className="mt-0.5 text-pink-600 shrink-0" />
                        <div className="min-w-0"><div className="font-semibold text-slate-900 text-sm">{b?.title}</div><div className="text-xs text-slate-500">{b?.detail}</div></div>
                      </motion.li>
                    ))}
                  </ul>
                </TiltCard>
              </Reveal>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- Contact */
export function Contact({ profile = {}, onAsk }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile?.email || '')
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 1800)
    } catch {}
  }
  const cards = [
    profile?.email && { icon: Mail, label: 'Email', value: profile.email, href: `mailto:${profile.email}`, c: '#4F46E5' },
    profile?.linkedin && { icon: Linkedin, label: 'LinkedIn', value: profile.linkedin.replace(/^https?:\/\/(www\.)?/, ''), href: profile.linkedin, c: '#0284C7' },
    profile?.github && { icon: Github, label: 'GitHub', value: profile.github.replace(/^https?:\/\/(www\.)?/, ''), href: profile.github, c: '#7C3AED' },
  ].filter(Boolean)

  return (
    <section id="contact" className="relative py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-3xl gradient-border gradient-border-animated bg-white/70 px-5 py-14 sm:px-10 sm:py-20 text-center shadow-[0_30px_80px_-30px_rgba(79,70,229,0.35)]">
            <Aurora />
            <div aria-hidden className="noise absolute inset-0" />
            <div className="relative">
              <div className="inline-flex items-center gap-2 mb-5 px-3 py-1 rounded-full border border-indigo-100 bg-white/80 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.28em] text-indigo-600">
                <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-teal-500 animate-pulse" />
                Let&apos;s talk
              </div>
              <h2 className="font-black leading-[0.95] tracking-tight text-balance" style={{ fontSize: 'clamp(36px, 8vw, 84px)' }}>
                <span className="text-gradient">Let&apos;s build</span><br /><span className="text-slate-900">something real.</span>
              </h2>
              <p className="mt-5 text-slate-600 max-w-xl mx-auto">
                {profile?.availability ? `${profile.availability}. ` : ''}I reply fastest by email.
              </p>
              <div className="mt-9 flex flex-wrap justify-center gap-3">
                {profile?.email && (
                  <Magnetic>
                    <a href={`mailto:${profile.email}`} className="btn-gradient shine inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm">
                      <Mail size={16} /> Email me
                    </a>
                  </Magnetic>
                )}
                {profile?.email && (
                  <Magnetic strength={0.2}>
                    <button
                      type="button"
                      onClick={copy}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium glass text-slate-700 hover:text-slate-900 transition"
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={copied ? 'y' : 'n'}
                          initial={{ opacity: 0, scale: 0.6 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.6 }}
                          transition={{ duration: 0.15 }}
                          className="inline-flex"
                        >
                          {copied ? <Check size={16} className="text-emerald-700" /> : <Copy size={16} />}
                        </motion.span>
                      </AnimatePresence>
                      {copied ? 'Copied!' : 'Copy email'}
                    </button>
                  </Magnetic>
                )}
                <Magnetic strength={0.2}>
                  <button
                    type="button"
                    onClick={onAsk}
                    className="shine inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium border border-indigo-200 bg-indigo-50/90 text-indigo-700 hover:bg-indigo-100 transition"
                  >
                    <Sparkles size={16} /> Ask my AI
                  </button>
                </Magnetic>
              </div>
              <span className="sr-only" role="status" aria-live="polite">{copied ? 'Email copied to clipboard' : ''}</span>
            </div>
          </div>
        </Reveal>

        {cards.length > 0 && (
          <Stagger className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-left">
            {cards.map((x) => (
              <StaggerItem key={x.label} className="h-full">
                <a href={x.href} target={x.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="block h-full rounded-2xl">
                  <TiltCard color={x.c} className="p-4 h-full">
                    <div className="relative flex items-center gap-3">
                      <span className="w-10 h-10 rounded-xl grid place-items-center shrink-0 transition-transform duration-300 group-hover:scale-110" style={{ background: alpha(x.c, 0.12), color: x.c }}><x.icon size={18} /></span>
                      <div className="min-w-0 flex-1"><div className="text-xs text-slate-400">{x.label}</div><div className="text-sm text-slate-900 truncate">{x.value}</div></div>
                      <ExternalLink size={14} className="shrink-0 text-slate-300 transition group-hover:text-slate-600" />
                    </div>
                  </TiltCard>
                </a>
              </StaggerItem>
            ))}
          </Stagger>
        )}

        <ContactForm />
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------- Footer */
export function Footer({ name }) {
  return (
    <footer className="relative py-8">
      <div aria-hidden className="divider-gradient absolute inset-x-0 top-0" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <span>© {new Date().getFullYear()} {name}</span>
        <a href="#top" className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 bg-white/70 hover:text-slate-900 hover:border-indigo-200 transition">
          <span className="grid place-items-center w-5 h-5 rounded-full bg-slate-100 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:bg-indigo-50">
            <ArrowUp size={12} />
          </span>
          Back to top
        </a>
      </div>
    </footer>
  )
}
