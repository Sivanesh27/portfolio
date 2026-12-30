'use client'

import Link from 'next/link'
import { FlaskConical, ArrowRight, Cpu, ShieldCheck } from 'lucide-react'
import { Reveal } from '@/components/site/effects'

// One ECG beat repeated across the card, drawn with an animated stroke.
const beat = (x) => `L${x},60 L${x + 14},60 Q${x + 20},52 ${x + 26},60 L${x + 34},60 L${x + 37},66 L${x + 42},14 L${x + 47},78 L${x + 51},60 L${x + 62},60 Q${x + 72},44 ${x + 82},60 L${x + 100},60`
const PATH = 'M0,60 ' + Array.from({ length: 8 }, (_, i) => beat(i * 100)).join(' ')

export default function LabTeaser() {
  return (
    <section id="lab" className="relative py-16 md:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal>
          <Link href="/lab" className="group relative block overflow-hidden rounded-3xl border border-slate-200 bg-white/80 backdrop-blur p-6 sm:p-10 shadow-[0_30px_80px_-40px_rgba(79,70,229,0.45)] hover:shadow-[0_30px_80px_-30px_rgba(79,70,229,0.55)] transition">
            <svg aria-hidden viewBox="0 0 800 90" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-24 w-full opacity-60">
              <defs>
                <linearGradient id="ecgTease" x1="0" x2="1"><stop offset="0" stopColor="#4F46E5" /><stop offset="1" stopColor="#0D9488" /></linearGradient>
              </defs>
              <path d={PATH} fill="none" stroke="url(#ecgTease)" strokeWidth="2.5" strokeLinejoin="round" className="ecg-draw" />
            </svg>
            <div className="relative grid md:grid-cols-[1fr_auto] gap-6 items-center pb-10">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-100 bg-white text-[11px] font-semibold uppercase tracking-[0.28em] text-indigo-600">
                  <FlaskConical size={13} /> Live lab
                </div>
                <h2 className="mt-4 text-3xl sm:text-4xl font-black tracking-tight text-slate-900">
                  Watch an ECG get analysed <span className="text-gradient">in real time</span>
                </h2>
                <p className="mt-3 text-slate-600 max-w-2xl">
                  Pick a heart rhythm and see heartbeat detection, HRV and rhythm classification run live, right in your browser.
                </p>
                <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5"><Cpu size={13} className="text-indigo-600" /> Runs on your device</span>
                  <span className="inline-flex items-center gap-1.5"><ShieldCheck size={13} className="text-emerald-600" /> No data leaves the browser</span>
                </div>
              </div>
              <span className="btn-gradient shine inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm justify-self-start md:justify-self-end">
                Open the lab <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
