'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  GraduationCap, MapPin, ChevronDown, BookOpen, ExternalLink, Users, Feather, Mail, Linkedin, Github,
  Copy, Check, ArrowUp, Briefcase, Sparkles, X, ChevronLeft, ChevronRight, Image as ImageIcon,
} from 'lucide-react'
import { TiltCard, SectionHeading, Reveal, Counter } from './effects'
import { colorFor, alpha, awardIcon } from '@/lib/theme'
import { fileUrl } from '@/lib/api'

const list = (a) => (Array.isArray(a) ? a : [])

/* ------------------------------------------------------------------ About */
export function About({ profile = {}, stats = [], education = [] }) {
  return (
    <section id="about" className="relative py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading eyebrow="ABOUT ME" title="Engineering" accent="healthcare intelligence" />

        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6">
          <Reveal>
            <TiltCard color="#4F46E5" max={3} className="p-6 sm:p-8 h-full">
              <p className="relative text-slate-600 leading-[1.85] text-[15px] sm:text-base">{profile.about}</p>
              <div className="relative mt-6 flex flex-wrap gap-2 text-xs">
                {profile.location && <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-slate-500"><MapPin size={12} />{profile.location}</span>}
                {profile.availability && <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700"><Sparkles size={12} />{profile.availability}</span>}
                {profile.languages && <span className="px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-slate-500">{profile.languages}</span>}
              </div>
            </TiltCard>
          </Reveal>

          <div className="grid gap-4">
            {list(education).map((e, i) => (
              <Reveal key={e.institution + i} delay={0.08 * i}>
                <TiltCard color={colorFor(e, i + 1)} max={4} className="p-5 sm:p-6">
                  <div className="relative flex gap-4">
                    <span className="w-11 h-11 shrink-0 rounded-xl grid place-items-center" style={{ background: alpha(colorFor(e, i + 1), 0.12), color: colorFor(e, i + 1) }}>
                      <GraduationCap size={20} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs text-slate-400">{e.period}</div>
                      <h3 className="font-bold text-slate-900 leading-snug">{e.institution}</h3>
                      <p className="text-sm text-slate-500">{e.degree}</p>
                      {e.score && <p className="text-sm font-semibold mt-1.5" style={{ color: colorFor(e, i + 1) }}>{e.score}</p>}
                      {list(e.details).map((d) => <p key={d} className="text-xs text-slate-500 mt-1">{d}</p>)}
                    </div>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {list(stats).map((s, i) => {
            const c = colorFor(s, i)
            return (
              <Reveal key={s.label + i} delay={0.05 * i}>
                <TiltCard color={c} className="p-4 sm:p-5 h-full">
                  <div className="relative text-2xl sm:text-3xl font-black" style={{ color: c }}><Counter value={s.value} suffix={s.suffix} /></div>
                  <div className="relative text-xs sm:text-sm font-semibold text-slate-700 mt-1">{s.label}</div>
                  <div className="relative text-[11px] text-slate-400 mt-0.5">{s.sublabel}</div>
                </TiltCard>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- Experience */
export function Experience({ experience = [] }) {
  const [open, setOpen] = useState(0)
  return (
    <section id="experience" className="relative py-20 md:py-28">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <SectionHeading eyebrow="WHERE I'VE WORKED" title="Experience" />
        <div className="relative">
          <div aria-hidden className="absolute left-[19px] sm:left-[23px] top-2 bottom-2 w-px bg-gradient-to-b from-indigo-500 via-teal-400 to-transparent" />
          <div className="space-y-4">
            {list(experience).map((e, i) => {
              const c = colorFor(e, i)
              const isOpen = open === i
              return (
                <Reveal key={e.company + i} delay={0.06 * i} className="relative pl-12 sm:pl-16">
                  <span aria-hidden className="absolute left-[11px] sm:left-[15px] top-6 w-[17px] h-[17px] rounded-full border-[3px] bg-[#FAFAF8]" style={{ borderColor: c, boxShadow: `0 0 18px ${alpha(c, 0.7)}` }} />
                  <TiltCard color={c} max={2} className="overflow-hidden">
                    <button onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen} className="relative w-full text-left p-5 sm:p-6 flex items-start gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                          <span>{e.period}</span>
                          {e.type && <span className="px-2 py-0.5 rounded-full" style={{ color: c, background: alpha(c, 0.1) }}>{e.type}</span>}
                          {i === 0 && /present/i.test(e.period) && <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">Current</span>}
                        </div>
                        <h3 className="mt-1.5 text-lg font-bold text-slate-900">{e.role}</h3>
                        <p className="text-sm font-medium" style={{ color: c }}>
                          <Briefcase size={13} className="inline -mt-0.5 mr-1" />{e.company}
                          {e.location && <span className="text-slate-400 font-normal"> · {e.location}</span>}
                        </p>
                      </div>
                      <ChevronDown size={18} className={`mt-1 shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && list(e.points).length > 0 && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="relative overflow-hidden px-5 sm:px-6">
                          <ul className="pb-5 space-y-2">
                            {list(e.points).map((pt, j) => (
                              <li key={j} className="flex gap-2.5 text-sm text-slate-600 leading-relaxed">
                                <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: c }} />{pt}
                              </li>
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
        <SectionHeading eyebrow="RESEARCH OUTPUT" title="Publications" accent="& IP" />
        <div className="grid md:grid-cols-2 gap-4">
          {list(publications).map((p, i) => {
            const c = colorFor(p, i)
            const sc = STATUS_COLOR[String(p.status).toLowerCase()] || c
            const Wrap = p.link ? 'a' : 'div'
            return (
              <Reveal key={p.title + i} delay={0.05 * (i % 2)}>
                <Wrap {...(p.link ? { href: p.link, target: '_blank', rel: 'noopener noreferrer' } : {})} className="block h-full">
                  <TiltCard color={c} max={3} className="p-5 sm:p-6 h-full">
                    <div className="relative flex items-start gap-4">
                      <span className="w-10 h-10 shrink-0 rounded-xl grid place-items-center" style={{ background: alpha(c, 0.12), color: c }}><BookOpen size={18} /></span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs mb-1.5">
                          <span className="px-2 py-0.5 rounded-full font-semibold" style={{ color: sc, background: alpha(sc, 0.12) }}>{p.status}</span>
                          <span className="text-slate-400">{p.year}</span>
                        </div>
                        <h3 className="font-semibold text-slate-900 leading-snug">{p.title}</h3>
                        <p className="text-sm text-slate-500 mt-1">{p.venue}</p>
                      </div>
                      {p.link && <ExternalLink size={16} className="shrink-0 text-slate-400 group-hover:text-slate-900 transition" />}
                    </div>
                  </TiltCard>
                </Wrap>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------- Skills */
export function Skills({ skills = [] }) {
  const all = list(skills).flatMap((g) => list(g.items))
  return (
    <section id="skills" className="relative py-20 md:py-28 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading eyebrow="TOOLBOX" title="Tech" accent="Stack" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {list(skills).map((g, i) => {
            const c = colorFor(g, i)
            return (
              <Reveal key={g.title + i} delay={0.05 * i}>
                <TiltCard color={c} className="p-5 sm:p-6 h-full">
                  <div className="relative flex items-center gap-2 mb-4">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: c, boxShadow: `0 0 12px ${c}` }} />
                    <h3 className="font-semibold text-slate-900">{g.title}</h3>
                    <span className="ml-auto text-xs text-slate-400">{list(g.items).length}</span>
                  </div>
                  <div className="relative flex flex-wrap gap-2">
                    {list(g.items).map((s) => (
                      <span key={s} className="text-sm px-3 py-1.5 rounded-lg text-slate-700 hover:-translate-y-0.5 transition-transform" style={{ background: alpha(c, 0.08), border: `1px solid ${alpha(c, 0.2)}` }}>{s}</span>
                    ))}
                  </div>
                </TiltCard>
              </Reveal>
            )
          })}
        </div>
      </div>
      {all.length > 0 && (
        <div className="mt-14 relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_15%,black_85%,transparent)]" aria-hidden>
          <div className="flex w-max gap-10 animate-marquee text-2xl sm:text-4xl font-black text-slate-900/[0.05] whitespace-nowrap">
            {[...all, ...all].map((s, i) => <span key={i}>{s}</span>)}
          </div>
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
      <motion.div initial={{ scale: 0.96, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, opacity: 0 }} className="relative w-full max-w-4xl rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden" role="dialog" aria-modal="true" aria-label={title}>
        <button onClick={onClose} aria-label="Close" className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/85 shadow text-slate-700 hover:text-slate-900"><X size={20} /></button>
        <div className="relative bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={fileUrl(images[idx])} alt={`${title} ${idx + 1}`} className="w-full max-h-[75svh] object-contain mx-auto" />
          {images.length > 1 && (
            <>
              <button aria-label="Previous image" onClick={() => setIdx((idx - 1 + images.length) % images.length)} className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/85 shadow text-slate-900"><ChevronLeft size={20} /></button>
              <button aria-label="Next image" onClick={() => setIdx((idx + 1) % images.length)} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/85 shadow text-slate-900"><ChevronRight size={20} /></button>
            </>
          )}
        </div>
        <div className="px-5 py-3 text-sm font-semibold text-slate-900 flex justify-between"><span>{title}</span>{images.length > 1 && <span className="text-slate-400 font-normal">{idx + 1} / {images.length}</span>}</div>
      </motion.div>
    </motion.div>
  )
}

export function Awards({ achievements = [], leadership = [], books = [] }) {
  const [gallery, setGallery] = useState(null)
  return (
    <section id="awards" className="relative py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading eyebrow="RECOGNITION" title="Achievements" accent="& Leadership" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {list(achievements).map((a, i) => {
            const c = colorFor(a, i)
            const Icon = awardIcon(a)
            const imgs = list(a.images).filter(Boolean)
            return (
              <Reveal key={a.title + i} delay={0.04 * i}>
                <TiltCard
                  color={c}
                  className={`h-full overflow-hidden flex flex-col ${imgs.length ? 'cursor-pointer' : ''}`}
                  {...(imgs.length ? { onClick: () => setGallery({ images: imgs, title: a.title }), role: 'button', tabIndex: 0, onKeyDown: (e) => e.key === 'Enter' && setGallery({ images: imgs, title: a.title }) } : {})}
                >
                  {imgs.length > 0 && (
                    <div className="relative h-36 overflow-hidden" style={{ background: alpha(c, 0.1) }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={fileUrl(imgs[0])} alt={a.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      {imgs.length > 1 && <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-white/85 shadow text-slate-700"><ImageIcon size={11} /> {imgs.length}</span>}
                    </div>
                  )}
                  <div className="relative p-5">
                    <div className="flex items-center justify-between mb-4">
                      <span className="w-10 h-10 rounded-xl grid place-items-center" style={{ background: alpha(c, 0.12), color: c }}><Icon size={18} /></span>
                      <span className="text-xs text-slate-400">{a.year}</span>
                    </div>
                    <h3 className="font-bold text-slate-900 leading-snug">{a.title}</h3>
                    <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{a.detail}</p>
                  </div>
                </TiltCard>
              </Reveal>
            )
          })}
        </div>
        <AnimatePresence>{gallery && <Lightbox {...gallery} onClose={() => setGallery(null)} />}</AnimatePresence>

        {(list(leadership).length > 0 || list(books).length > 0) && (
          <div className="mt-6 grid lg:grid-cols-2 gap-4">
            {list(leadership).length > 0 && (
              <Reveal>
                <TiltCard color="#7C3AED" max={3} className="p-5 sm:p-6 h-full">
                  <div className="relative text-[11px] tracking-[0.25em] text-slate-400 mb-4">LEADERSHIP</div>
                  <div className="relative space-y-3">
                    {list(leadership).map((l, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <Users size={16} className="mt-0.5 text-violet-600 shrink-0" />
                        <div><div className="font-semibold text-slate-900 text-sm">{l.role}</div><div className="text-xs text-slate-500">{l.org}</div></div>
                      </div>
                    ))}
                  </div>
                </TiltCard>
              </Reveal>
            )}
            {list(books).length > 0 && (
              <Reveal delay={0.08}>
                <TiltCard color="#DB2777" max={3} className="p-5 sm:p-6 h-full">
                  <div className="relative text-[11px] tracking-[0.25em] text-slate-400 mb-4">BEYOND CODE · AUTHOR</div>
                  <div className="relative space-y-3">
                    {list(books).map((b, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <Feather size={16} className="mt-0.5 text-pink-600 shrink-0" />
                        <div><div className="font-semibold text-slate-900 text-sm">{b.title}</div><div className="text-xs text-slate-500">{b.detail}</div></div>
                      </div>
                    ))}
                  </div>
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
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1600) } catch {}
  }
  const cards = [
    profile.email && { icon: Mail, label: 'Email', value: profile.email, href: `mailto:${profile.email}`, c: '#4F46E5' },
    profile.linkedin && { icon: Linkedin, label: 'LinkedIn', value: profile.linkedin.replace(/^https?:\/\/(www\.)?/, ''), href: profile.linkedin, c: '#0284C7' },
    profile.github && { icon: Github, label: 'GitHub', value: profile.github.replace(/^https?:\/\/(www\.)?/, ''), href: profile.github, c: '#7C3AED' },
  ].filter(Boolean)

  return (
    <section id="contact" className="relative py-20 md:py-28 overflow-hidden">
      <div aria-hidden className="absolute left-1/2 top-1/3 -translate-x-1/2 w-[700px] h-[360px] rounded-full bg-indigo-100/70 blur-[120px]" />
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 text-center">
        <Reveal>
          <div className="text-[11px] tracking-[0.32em] text-indigo-600 font-semibold mb-4">LET&apos;S TALK</div>
          <h2 className="font-black leading-[0.95] tracking-tight" style={{ fontSize: 'clamp(40px, 8vw, 84px)' }}>
            <span className="text-gradient">Let&apos;s build</span><br /><span className="text-slate-900">something real.</span>
          </h2>
          <p className="mt-5 text-slate-500 max-w-xl mx-auto">{profile.availability}. I reply fastest by email.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm text-white bg-gradient-to-r from-indigo-600 to-teal-600 hover:brightness-110 transition"><Mail size={16} /> Email me</a>
            <button onClick={copy} className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm glass text-slate-700 hover:bg-slate-100 transition">
              {copied ? <Check size={16} className="text-emerald-700" /> : <Copy size={16} />} {copied ? 'Copied!' : 'Copy email'}
            </button>
            <button onClick={onAsk} className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition"><Sparkles size={16} /> Ask my AI</button>
          </div>
        </Reveal>

        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-left">
          {cards.map((x, i) => (
            <Reveal key={x.label} delay={0.05 * i}>
              <a href={x.href} target={x.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="block h-full">
                <TiltCard color={x.c} className="p-4 h-full">
                  <div className="relative flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl grid place-items-center shrink-0" style={{ background: alpha(x.c, 0.12), color: x.c }}><x.icon size={18} /></span>
                    <div className="min-w-0"><div className="text-xs text-slate-400">{x.label}</div><div className="text-sm text-slate-900 truncate">{x.value}</div></div>
                  </div>
                </TiltCard>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Footer({ name }) {
  return (
    <footer className="border-t border-slate-200 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
        <span>© {new Date().getFullYear()} {name}</span>
        <a href="#top" className="inline-flex items-center gap-1.5 hover:text-slate-900 transition"><ArrowUp size={13} /> Back to top</a>
      </div>
    </footer>
  )
}
