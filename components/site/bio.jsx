'use client'

/* Biomedical / AI themed animations.
   - Scroll-linked pieces (DNA rail, ECG + neural dividers) are driven by
     framer-motion motion values: they play forward as you scroll down and
     rewind as you scroll up, with no React re-renders per frame.
   - Looping pieces (vitals monitor, blog network) use CSS animations and are
     paused while off-screen.
   Everything respects prefers-reduced-motion and works on touch screens. */

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  motion, useScroll, useTransform, useSpring, useMotionValueEvent, useReducedMotion,
} from 'framer-motion'
import { Activity, HeartPulse, Brain, Mail, ArrowUpRight } from 'lucide-react'

/** Adds `is-playing` while the element is on screen, so CSS loops pause off-screen. */
function usePlayWhenVisible() {
  const ref = useRef(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') { setOn(true); return }
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: '80px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, on]
}

/* ------------------------------------------------------------- ECG path */
function ecgPath(beats, bw = 150, base = 60) {
  let d = `M0,${base}`
  for (let k = 0; k < beats; k++) {
    const x = k * bw
    d += ` L${x + 18},${base} Q${x + 27},${base - 11} ${x + 36},${base}` // P wave
    d += ` L${x + 50},${base} L${x + 55},${base + 9} L${x + 62},${base - 50} L${x + 69},${base + 32} L${x + 75},${base}` // QRS
    d += ` L${x + 92},${base} Q${x + 105},${base - 20} ${x + 118},${base} L${x + bw},${base}` // T wave
  }
  return d
}

/**
 * Full-width heartbeat line that draws itself as the divider scrolls through
 * the viewport, with a glowing "pen" dot at the tip. Reverses on scroll-up.
 */
export function ECGDivider({ label = 'Vitals', color = '#4F46E5', color2 = '#0D9488' }) {
  const ref = useRef(null)
  const pathRef = useRef(null)
  const dotRef = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 95%', 'end 35%'] })
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.3 })
  const id = useMemo(() => `ecg-${label.replace(/\W/g, '')}-${color.slice(1)}`, [label, color])
  const d = useMemo(() => ecgPath(8), [])
  const [bpm, setBpm] = useState(0)

  useMotionValueEvent(progress, 'change', (v) => {
    const p = pathRef.current, dot = dotRef.current
    if (p && dot) {
      const len = p.getTotalLength()
      const pt = p.getPointAtLength(Math.max(0, Math.min(1, v)) * len)
      dot.setAttribute('cx', pt.x)
      dot.setAttribute('cy', pt.y)
      dot.style.opacity = v > 0.01 && v < 0.995 ? '1' : '0'
    }
    const b = Math.round(60 + v * 32)
    setBpm((prev) => (prev === b ? prev : b))
  })

  return (
    <div ref={ref} aria-hidden className="relative max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <div className="flex items-center justify-between mb-2 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">
        <span className="inline-flex items-center gap-1.5"><HeartPulse size={13} style={{ color }} />{label}</span>
        <span className="tabular-nums" style={{ color }}>{reduce ? 72 : bpm || 60} BPM</span>
      </div>
      <svg viewBox="0 0 1200 110" preserveAspectRatio="none" className="w-full h-16 sm:h-24 overflow-visible">
        <defs>
          <linearGradient id={id} x1="0" x2="1">
            <stop offset="0" stopColor={color} />
            <stop offset="1" stopColor={color2} />
          </linearGradient>
        </defs>
        <path d={d} fill="none" stroke="rgba(15,23,42,0.07)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <motion.path
          ref={pathRef}
          d={d}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          style={{ pathLength: reduce ? 1 : progress }}
        />
        <circle ref={dotRef} r="5" fill={color2} style={{ opacity: 0, filter: `drop-shadow(0 0 6px ${color2})` }} />
      </svg>
    </div>
  )
}

/* ------------------------------------------------------------ neural net */
const LAYERS = [4, 6, 6, 3]

/**
 * A small neural network whose layers "fire" one after another as it scrolls
 * into view (and switch off again on the way back up).
 */
export function NeuralDivider({ label = 'Neural pathway' }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 90%', 'end 40%'] })
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.3 })
  const W = 1000, H = 200
  const nodes = useMemo(
    () => LAYERS.map((n, li) => Array.from({ length: n }, (_, i) => ({
      x: 80 + (li * (W - 160)) / (LAYERS.length - 1),
      y: 20 + ((i + 0.5) * (H - 40)) / n,
    }))),
    [],
  )
  return (
    <div ref={ref} aria-hidden className="relative max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <div className="flex items-center justify-center gap-2 mb-2 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">
        <Brain size={13} className="text-violet-500" />{label}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
        {nodes.slice(0, -1).map((layer, li) =>
          layer.map((a, ai) =>
            nodes[li + 1].map((b, bi) => (
              <Edge key={`${li}-${ai}-${bi}`} a={a} b={b} p={p} start={li / (LAYERS.length - 1)} reduce={reduce} />
            )),
          ),
        )}
        {nodes.map((layer, li) => layer.map((n, i) => (
          <Node key={`${li}-${i}`} n={n} p={p} at={li / (LAYERS.length - 1)} reduce={reduce} hue={li} />
        )))}
      </svg>
    </div>
  )
}

const NODE_COLORS = ['#4F46E5', '#7C3AED', '#0284C7', '#0D9488']
function Edge({ a, b, p, start, reduce }) {
  const span = 1 / (LAYERS.length - 1)
  const len = useTransform(p, [start * 0.9, (start + span) * 0.9], [0, 1], { clamp: true })
  const op = useTransform(p, [start * 0.9, (start + span) * 0.9], [0.08, 0.35], { clamp: true })
  return (
    <motion.line
      x1={a.x} y1={a.y} x2={b.x} y2={b.y}
      stroke="#6366F1" strokeWidth="1"
      style={{ pathLength: reduce ? 1 : len, opacity: reduce ? 0.3 : op }}
    />
  )
}
function Node({ n, p, at, reduce, hue }) {
  const s = useTransform(p, [Math.max(0, at * 0.9 - 0.05), at * 0.9 + 0.02], [0.55, 1], { clamp: true })
  const glow = useTransform(p, [Math.max(0, at * 0.9 - 0.05), at * 0.9 + 0.02], [0, 0.35], { clamp: true })
  const c = NODE_COLORS[hue % NODE_COLORS.length]
  return (
    <g transform={`translate(${n.x} ${n.y})`}>
      <motion.circle r="16" fill={c} style={{ opacity: reduce ? 0.2 : glow, scale: reduce ? 1 : s }} />
      <motion.circle r="7" fill="#fff" stroke={c} strokeWidth="3" style={{ scale: reduce ? 1 : s }} />
    </g>
  )
}

/* -------------------------------------------------------------- DNA rail */
const PAIRS = 16
/**
 * DNA double helix fixed to the right edge (tablet and up). It twists as you
 * scroll and untwists as you scroll back up.
 */
export function DNARail() {
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const phase = useSpring(useTransform(scrollYProgress, [0, 1], [0, Math.PI * 8]), { stiffness: 90, damping: 22 })
  if (reduce) return null
  return (
    <div aria-hidden className="pointer-events-none fixed right-2 lg:right-4 top-1/2 -translate-y-1/2 z-10 hidden md:block opacity-70">
      <svg width="56" height="420" viewBox="0 0 56 420">
        {Array.from({ length: PAIRS }, (_, i) => <BasePair key={i} i={i} phase={phase} />)}
      </svg>
    </div>
  )
}
function BasePair({ i, phase }) {
  const y = 14 + i * 25.5
  const off = i * 0.55
  const x1 = useTransform(phase, (v) => 28 + 20 * Math.sin(v + off))
  const x2 = useTransform(phase, (v) => 28 - 20 * Math.sin(v + off))
  const r1 = useTransform(phase, (v) => 3.2 + 1.6 * Math.cos(v + off))
  const r2 = useTransform(phase, (v) => 3.2 - 1.6 * Math.cos(v + off))
  return (
    <g>
      <motion.line x1={x1} x2={x2} y1={y} y2={y} stroke="rgba(99,102,241,0.28)" strokeWidth="1.5" />
      <motion.circle cx={x1} cy={y} r={r1} fill="#4F46E5" />
      <motion.circle cx={x2} cy={y} r={r2} fill="#0D9488" />
    </g>
  )
}

/* -------------------------------------------------------- vitals monitor */
/**
 * Patient-monitor style panel for the bottom of the page: live ECG and pleth
 * waveforms, flickering readings and a call to action. Loops only while visible.
 */
export function VitalsMonitor({ profile = {}, stats = [], onAsk }) {
  const [ref, on] = usePlayWhenVisible()
  const reduce = useReducedMotion()
  const [hr, setHr] = useState(72)
  const [spo2, setSpo2] = useState(98)
  useEffect(() => {
    if (!on || reduce) return
    const id = setInterval(() => {
      setHr(70 + Math.round(Math.random() * 8))
      setSpo2(97 + Math.round(Math.random() * 2))
    }, 1400)
    return () => clearInterval(id)
  }, [on, reduce])

  const ecg = useMemo(() => ecgPath(8, 150, 55), [])
  const pleth = useMemo(() => {
    let d = 'M0,70'
    for (let k = 0; k < 10; k++) {
      const x = k * 120
      d += ` C${x + 20},70 ${x + 30},18 ${x + 48},20 C${x + 62},22 ${x + 66},48 ${x + 74},46 C${x + 82},44 ${x + 92},64 ${x + 120},70`
    }
    return d
  }, [])
  const name = profile.shortName || profile.name || 'Candidate'
  const readouts = (Array.isArray(stats) ? stats : []).filter(Boolean).slice(0, 3)

  return (
    <section ref={ref} className={`relative px-4 sm:px-6 py-16 sm:py-24 ${on && !reduce ? 'is-playing' : ''}`}>
      <div className="relative max-w-6xl mx-auto overflow-hidden rounded-3xl bg-[#060B16] text-slate-200 shadow-[0_40px_80px_-40px_rgba(15,23,42,0.7)] ring-1 ring-white/10">
        <div aria-hidden className="absolute inset-0 monitor-grid opacity-60" />
        <div aria-hidden className="absolute inset-0 monitor-scan" />

        {/* top bar */}
        <div className="relative flex flex-wrap items-center justify-between gap-2 px-5 sm:px-8 py-4 border-b border-white/10 text-[10px] sm:text-xs font-mono uppercase tracking-widest">
          <span className="inline-flex items-center gap-2 text-emerald-400">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70 animate-ping" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" /></span>
            Live monitor
          </span>
          <span className="text-slate-400 truncate">Profile: {name}</span>
          <span className="text-slate-500 hidden sm:inline">Status: Ready to hire</span>
        </div>

        <div className="relative grid lg:grid-cols-[1fr_220px]">
          {/* waveforms */}
          <div className="px-3 sm:px-6 py-5 space-y-3 min-w-0">
            <Wave label="ECG · II" color="#34D399" d={ecg} speed="6s" />
            <Wave label="PLETH" color="#38BDF8" d={pleth} speed="5s" />
            <Wave label="NEURAL" color="#A78BFA" d={ecg} speed="9s" dash />
          </div>
          {/* readouts */}
          <div className="grid grid-cols-3 lg:grid-cols-1 border-t lg:border-t-0 lg:border-l border-white/10">
            <Readout label="HR" unit="bpm" value={hr} color="text-emerald-400" icon={<HeartPulse size={14} className="monitor-beat" />} />
            <Readout label="SpO₂" unit="%" value={spo2} color="text-sky-400" />
            <Readout label="Drive" unit="%" value={100} color="text-violet-400" icon={<Activity size={14} />} />
          </div>
        </div>

        {readouts.length > 0 && (
          <div className="relative grid grid-cols-3 border-t border-white/10 text-center">
            {readouts.map((s, i) => (
              <div key={i} className="px-2 py-4 border-r last:border-r-0 border-white/10">
                <div className="font-mono text-lg sm:text-2xl font-bold text-white tabular-nums">{s.value}{s.suffix || ''}</div>
                <div className="text-[10px] sm:text-xs uppercase tracking-wider text-slate-400 mt-1 line-clamp-2">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-5 sm:px-8 py-6 border-t border-white/10 bg-white/[0.02]">
          <div>
            <div className="text-white font-bold text-lg sm:text-xl">All vitals look great.</div>
            <div className="text-slate-400 text-sm">Next step: a conversation with {name}.</div>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.email && (
              <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 rounded-full bg-emerald-400 text-slate-900 font-semibold px-5 py-2.5 text-sm hover:bg-emerald-300 transition">
                <Mail size={16} /> Get in touch
              </a>
            )}
            {onAsk && (
              <button type="button" onClick={onAsk} className="inline-flex items-center gap-2 rounded-full border border-white/20 text-white px-5 py-2.5 text-sm hover:bg-white/10 transition">
                Ask the AI <ArrowUpRight size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function Wave({ label, color, d, speed, dash }) {
  return (
    <div className="relative">
      <div className="absolute left-1 top-0 text-[9px] sm:text-[10px] font-mono tracking-widest" style={{ color }}>{label}</div>
      <div className="overflow-hidden h-14 sm:h-16">
        <svg viewBox="0 0 2400 110" preserveAspectRatio="none" className="monitor-wave h-full w-[200%]" style={{ animationDuration: speed }}>
          <path d={d} transform="translate(0 0)" fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeDasharray={dash ? '6 6' : undefined} style={{ filter: `drop-shadow(0 0 4px ${color})` }} />
          <path d={d} transform="translate(1200 0)" fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeDasharray={dash ? '6 6' : undefined} style={{ filter: `drop-shadow(0 0 4px ${color})` }} />
        </svg>
      </div>
    </div>
  )
}

function Readout({ label, unit, value, color, icon }) {
  return (
    <div className="px-3 sm:px-5 py-4 border-r last:border-r-0 lg:border-r-0 lg:border-b lg:last:border-b-0 border-white/10">
      <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-slate-400">
        <span>{label}</span><span className={color}>{icon}</span>
      </div>
      <div className={`font-mono font-bold tabular-nums text-3xl sm:text-4xl ${color}`}>
        {value}<span className="text-xs text-slate-500 ml-1">{unit}</span>
      </div>
    </div>
  )
}

/* -------------------------------------------------- blog hero animation */
/**
 * Brain-like neural constellation for the blog header: signals travel along
 * the connections, and the whole network drifts and rotates with scroll.
 */
export function NeuralConstellation({ className = '' }) {
  const [ref, on] = usePlayWhenVisible()
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const rotate = useTransform(scrollY, [0, 800], [0, reduce ? 0 : 25])
  const y = useTransform(scrollY, [0, 800], [0, reduce ? 0 : 120])
  const { pts, links } = useMemo(() => {
    // Deterministic layout (no Math.random during render → no hydration mismatch).
    const pts = []
    const N = 26
    for (let i = 0; i < N; i++) {
      const a = i * 2.39996
      const r = 40 + 150 * Math.sqrt((i + 0.5) / N)
      pts.push({ x: 250 + r * Math.cos(a) * 1.25, y: 200 + r * Math.sin(a) * 0.85 })
    }
    const links = []
    pts.forEach((p, i) => {
      pts
        .map((q, j) => ({ j, d: Math.hypot(p.x - q.x, p.y - q.y) }))
        .filter((o) => o.j > i)
        .sort((a, b) => a.d - b.d)
        .slice(0, 2)
        .forEach((o) => links.push([i, o.j]))
    })
    return { pts, links }
  }, [])
  return (
    <motion.div ref={ref} aria-hidden style={{ rotate, y }} className={`pointer-events-none ${on && !reduce ? 'is-playing' : ''} ${className}`}>
      <svg viewBox="0 0 500 400" className="w-full h-full">
        <defs>
          <linearGradient id="nc-g" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#4F46E5" /><stop offset="1" stopColor="#0D9488" />
          </linearGradient>
        </defs>
        {links.map(([a, b], i) => (
          <g key={i}>
            <line x1={pts[a].x} y1={pts[a].y} x2={pts[b].x} y2={pts[b].y} stroke="url(#nc-g)" strokeOpacity="0.22" strokeWidth="1" />
            <line
              x1={pts[a].x} y1={pts[a].y} x2={pts[b].x} y2={pts[b].y}
              stroke="url(#nc-g)" strokeWidth="2" strokeLinecap="round" pathLength="100"
              className="nc-signal" style={{ animationDelay: `${(i * 0.37) % 4}s` }}
            />
          </g>
        ))}
        {pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={i % 5 === 0 ? 5 : 3.2} fill={i % 2 ? '#0D9488' : '#4F46E5'} className="nc-node" style={{ animationDelay: `${(i * 0.29) % 3}s` }} />
        ))}
      </svg>
    </motion.div>
  )
}
