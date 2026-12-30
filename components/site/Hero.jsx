'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Github, Linkedin, Mail, MapPin, Sparkles, FileDown, ChevronDown } from 'lucide-react'
import { Typewriter, Aurora, Magnetic, Counter, LiveClock, EASE } from './effects'
import { DotGlobe } from './fx'
import { fileUrl } from '@/lib/api'

const ease = EASE

function fadeUp(reduce, delay = 0, y = 16) {
  return {
    initial: reduce ? { opacity: 0 } : { opacity: 0, y },
    animate: reduce ? { opacity: 1 } : { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0.3 : 0.7, delay: reduce ? 0 : delay, ease },
  }
}

export default function Hero({ profile = {}, stats = [], resumeUrl, onAsk }) {
  const reduce = useReducedMotion()
  const p = profile || {}
  const first = (p.shortName || p.name || '').toUpperCase()
  const nameWords = first.split(/\s+/).filter(Boolean)
  const chips = (Array.isArray(stats) ? stats : []).slice(0, 3)
  const roles = (Array.isArray(p.roles) && p.roles.length ? p.roles : [p.title]).filter(Boolean)

  return (
    <section id="top" className="relative isolate min-h-[100svh] flex items-center overflow-hidden">
      <Aurora className="opacity-80" />
      <div aria-hidden className="absolute inset-0 grid-bg opacity-50 fade-mask-radial" />
      <div aria-hidden className="absolute inset-0 noise" />

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 pt-28 pb-24 grid lg:grid-cols-[1.15fr_0.85fr] gap-12 lg:gap-8 items-center">
        {/* Text */}
        <div className="order-2 lg:order-1 text-center lg:text-left min-w-0">
          {p.currentRole && (
            <motion.div
              {...fadeUp(reduce, 0, 12)}
              className="inline-flex max-w-full items-center gap-2 text-xs sm:text-sm px-3.5 py-1.5 rounded-full mb-6 border border-emerald-200 bg-emerald-50/80 backdrop-blur text-emerald-700 shadow-sm"
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <span className="truncate">{p.currentRole}</span>
            </motion.div>
          )}

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reduce ? 0 : 0.15 }}
            className="text-slate-500 tracking-[0.35em] text-xs sm:text-sm mb-2 font-medium"
          >
            HI, I&apos;M
          </motion.p>

          <h1
            className="font-black leading-[0.92] tracking-tight break-words"
            style={{ fontSize: 'clamp(44px, 10vw, 112px)' }}
          >
            {/* Full name for search engines and screen readers; the animated words below are decorative. */}
            {p.name && <span className="sr-only">{p.name}</span>}
            {nameWords.map((w, i) => (
              <span key={`${w}-${i}`} aria-hidden className="word-jelly inline-block overflow-hidden align-bottom pb-[0.08em] mr-[0.22em] last:mr-0">
                <motion.span
                  className="inline-block text-gradient"
                  initial={reduce ? { opacity: 0 } : { y: '110%', opacity: 0, rotate: 4 }}
                  animate={reduce ? { opacity: 1 } : { y: '0%', opacity: 1, rotate: 0 }}
                  transition={{ duration: reduce ? 0.3 : 0.9, delay: reduce ? 0 : 0.2 + i * 0.12, ease }}
                >
                  {w}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reduce ? 0 : 0.45 }}
            className="mt-3 text-slate-500 tracking-[0.25em] text-xs sm:text-sm"
          >
            {(p.name || '').toUpperCase()}
          </motion.p>

          <motion.div
            {...fadeUp(reduce, 0.55, 10)}
            className="mt-6 inline-flex items-center gap-3 text-lg sm:text-2xl font-semibold text-slate-700 min-h-[1.6em]"
          >
            <span aria-hidden className="hidden sm:block h-px w-10 bg-gradient-to-r from-indigo-500 to-teal-500" />
            <Typewriter words={roles} />
          </motion.div>

          {p.tagline && (
            <motion.p
              {...fadeUp(reduce, 0.65, 10)}
              className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed max-w-xl mx-auto lg:mx-0"
            >
              {p.tagline}
            </motion.p>
          )}

          <motion.div
            {...fadeUp(reduce, 0.75)}
            className="mt-8 flex flex-wrap gap-3 justify-center lg:justify-start"
          >
            <Magnetic>
              <a
                href="#projects"
                className="group btn-gradient shine inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm"
              >
                View my work <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
              </a>
            </Magnetic>
            {resumeUrl && (
              <Magnetic>
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gradient-border gradient-border-hover inline-flex items-center gap-2 px-6 py-3 rounded-full font-medium text-sm text-slate-900 glass hover:bg-white transition"
                >
                  <FileDown size={16} /> Resume
                </a>
              </Magnetic>
            )}
            <Magnetic>
              <button
                type="button"
                onClick={onAsk}
                className="shine inline-flex items-center gap-2 px-6 py-3 rounded-full font-medium text-sm text-indigo-700 border border-indigo-200 bg-indigo-50/90 hover:bg-indigo-100 transition"
              >
                <Sparkles size={16} /> Ask my AI
              </button>
            </Magnetic>
          </motion.div>

          {/* Stats (mobile row; on larger screens they float around the photo) */}
          {chips.length > 0 && (
            <motion.div {...fadeUp(reduce, 0.85)} className="mt-8 grid grid-cols-3 gap-2 sm:hidden">
              {chips.map((s, i) => (
                <div key={s?.label || i} className="glass rounded-2xl px-2 py-3 text-center min-w-0">
                  <div className="text-lg font-black text-gradient leading-none">
                    <Counter value={s?.value} suffix={s?.suffix || ''} />
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1 leading-tight break-words">{s?.label}</div>
                </div>
              ))}
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reduce ? 0 : 0.95 }}
            className="mt-8 flex flex-wrap items-center gap-5 justify-center lg:justify-start text-slate-500"
          >
            {p.github && (
              <a href={p.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="p-1 rounded-lg hover:text-slate-900 hover:-translate-y-0.5 transition">
                <Github size={20} />
              </a>
            )}
            {p.linkedin && (
              <a href={p.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="p-1 rounded-lg hover:text-[#0A66C2] hover:-translate-y-0.5 transition">
                <Linkedin size={20} />
              </a>
            )}
            {p.email && (
              <a href={`mailto:${p.email}`} aria-label="Email" className="p-1 rounded-lg hover:text-indigo-600 hover:-translate-y-0.5 transition">
                <Mail size={20} />
              </a>
            )}
            {p.location && (
              <>
                <span aria-hidden className="w-px h-4 bg-slate-300" />
                <span className="inline-flex items-center gap-1.5 text-xs"><MapPin size={13} />{p.location}</span>
                <LiveClock className="hidden sm:inline-flex text-xs text-slate-500" />
              </>
            )}
          </motion.div>
        </div>

        {/* Photo */}
        <motion.div
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1 }}
          transition={{ duration: reduce ? 0.3 : 1.1, delay: reduce ? 0 : 0.25, ease }}
          className="order-1 lg:order-2 relative mx-auto w-52 h-52 sm:w-72 sm:h-72 lg:w-[360px] lg:h-[360px]"
        >
          <DotGlobe className="-left-[32%] -top-[32%] w-[164%] h-[164%]" />
          <div className={`relative w-full h-full pointer-events-none ${reduce ? '' : 'animate-float-slow'}`}>
            <div aria-hidden className="absolute -inset-8 rounded-full bg-gradient-to-tr from-indigo-300/40 via-sky-200/40 to-teal-200/40 blur-3xl" />
            {/* orbit rings */}
            <div aria-hidden className="absolute -inset-5 sm:-inset-7 rounded-full border border-dashed border-indigo-200/80 animate-spin-slow" />
            <motion.div
              aria-hidden
              className="absolute -inset-5 sm:-inset-7"
              animate={reduce ? undefined : { rotate: 360 }}
              transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
            >
              <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 h-3 w-3 rounded-full bg-indigo-500 shadow-[0_0_12px_rgba(79,70,229,0.7)]" />
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 h-2 w-2 rounded-full bg-teal-500 shadow-[0_0_10px_rgba(13,148,136,0.7)]" />
            </motion.div>
            <motion.div
              aria-hidden
              className="absolute -inset-1"
              animate={reduce ? undefined : { rotate: -360 }}
              transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
            >
              <span className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-sky-500 shadow-[0_0_10px_rgba(2,132,199,0.7)]" />
            </motion.div>
            <div aria-hidden className="absolute -inset-[3px] rounded-full animate-spin-slow" style={{ background: 'conic-gradient(from 0deg, #4F46E5, #0284C7, #0D9488, #4F46E5)' }} />
            <div className="absolute inset-0 rounded-full overflow-hidden bg-[#FAFAF8] border-[6px] border-white shadow-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={fileUrl(p.photo) || '/profile.jpeg'} alt={p.name || 'Profile photo'} className="w-full h-full object-cover object-top" />
            </div>
          </div>

          {chips.map((s, i) => (
            <motion.div
              key={s?.label || i}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.9 }}
              animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: reduce ? 0 : 0.9 + i * 0.15, ease }}
              className={`hidden sm:block absolute z-10 ${['-left-12 top-4', '-right-10 top-1/2', 'left-0 -bottom-6'][i]}`}
            >
              <div
                className={`glass-strong rounded-2xl px-4 py-3 ${reduce ? '' : 'animate-float'}`}
                style={{ animationDelay: `${i * 0.8}s` }}
              >
                <div className="text-xl font-black text-gradient leading-none">
                  <Counter value={s?.value} suffix={s?.suffix || ''} />
                </div>
                <div className="text-[11px] text-slate-500 mt-1 whitespace-nowrap">{s?.label}</div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      <a
        href="#about"
        aria-label="Scroll down"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden sm:flex flex-col items-center gap-1 text-slate-400 hover:text-indigo-600 transition-colors"
      >
        <span className="flex w-6 h-10 rounded-full border border-slate-300 justify-center pt-2">
          <motion.span
            animate={reduce ? undefined : { y: [0, 10, 0], opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            className="w-1 h-2 rounded-full bg-gradient-to-b from-indigo-500 to-teal-500"
          />
        </span>
        <ChevronDown size={14} aria-hidden />
      </a>
    </section>
  )
}
