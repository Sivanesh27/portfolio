'use client'

/* DNA double helix fixed to the right edge. It is driven by scroll position,
   so it twists as you scroll down and untwists as you scroll up. Respects
   prefers-reduced-motion; hidden on phones so it never covers content. */

import { motion, useScroll, useTransform, useSpring, useReducedMotion } from 'framer-motion'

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
