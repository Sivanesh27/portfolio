'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, FlaskConical } from 'lucide-react'
import { usePortfolio, resumeHref } from '@/lib/api'
import { ScrollProgress, PageBackdrop, Reveal } from '@/components/site/effects'
import Navbar from '@/components/site/Navbar'
import { Footer } from '@/components/site/Sections'
import ChatWidget from '@/components/site/ChatWidget'
import EcgLab from './EcgLab'

const STEPS = [
  ['Band-pass filter', '5-15 Hz zero-phase filter isolates QRS energy and removes baseline wander, muscle noise and 50 Hz mains hum.'],
  ['Derivative + squaring', 'Emphasises the steep slopes of the QRS complex and makes every value positive.'],
  ['Moving-window integration', 'A 150 ms window turns each QRS into one smooth energy bump.'],
  ['Adaptive thresholds', 'Signal and noise levels are tracked beat by beat, with search-back for missed beats and a 200 ms refractory period.'],
  ['HRV + rhythm rules', 'RR intervals give heart rate, SDNN, RMSSD and pNN50; irregularity and compensatory-pause patterns separate AF and premature beats from sinus rhythms.'],
]

export default function LabView() {
  const { data } = usePortfolio()
  const [chat, setChat] = useState(false)
  const p = data.profile || {}
  return (
    <main id="main" className="relative min-h-screen text-slate-900 overflow-x-clip">
      <PageBackdrop />
      <ScrollProgress />
      <Navbar name={p.name} resumeUrl={resumeHref(data)} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600 transition"><ArrowLeft size={15} /> Home</Link>
        <header className="mt-6 mb-8 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-100 bg-white/80 text-[11px] font-semibold uppercase tracking-[0.28em] text-indigo-600">
            <FlaskConical size={13} /> Live lab
          </div>
          <h1 className="mt-4 font-black tracking-tight leading-[1.02]" style={{ fontSize: 'clamp(34px, 6vw, 64px)' }}>
            <span className="text-gradient">Heartbeat analysis,</span> live in your browser
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Pick a rhythm, add noise, or upload your own ECG. Watch each step of the detection pipeline find every heartbeat and classify the rhythm in milliseconds, without sending any data to a server.
          </p>
        </header>

        <EcgLab />

        <Reveal className="mt-14">
          <h2 className="text-2xl font-black">How it works</h2>
          <ol className="mt-5 grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="glass rounded-2xl p-4">
                <div className="text-xs font-bold text-indigo-600">Step {i + 1}</div>
                <div className="mt-1 font-bold text-slate-900">{t}</div>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{d}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
      <Footer name={p.name} />
      <ChatWidget open={chat} setOpen={setChat} profile={p} />
    </main>
  )
}
