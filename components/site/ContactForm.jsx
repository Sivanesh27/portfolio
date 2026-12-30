'use client'

import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import { api } from '@/lib/api'
import { Reveal } from './effects'

const field =
  'w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-3 text-[15px] text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10'

export default function ContactForm() {
  const [f, setF] = useState({ name: '', email: '', subject: '', message: '', website: '' })
  const [state, setState] = useState('idle') // idle | sending | sent | error
  const [error, setError] = useState('')
  const started = useRef(0)
  const set = (k) => (e) => {
    if (!started.current) started.current = Date.now()
    setF((x) => ({ ...x, [k]: e.target.value }))
  }

  const submit = async (e) => {
    e.preventDefault()
    if (state === 'sending') return
    setState('sending'); setError('')
    try {
      await api('/api/messages', { method: 'POST', body: { ...f, elapsed: started.current ? Date.now() - started.current : 0 } })
      setState('sent')
      setF({ name: '', email: '', subject: '', message: '', website: '' })
      started.current = 0
    } catch (err) {
      setState('error')
      setError(err?.status ? err.message : 'Could not send right now. Please email me directly instead.')
    }
  }

  return (
    <Reveal className="mt-10">
      <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200/80 bg-white/80 backdrop-blur p-6 sm:p-10 shadow-[0_20px_60px_-30px_rgba(79,70,229,0.35)] text-left">
        <h3 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">Get in Touch</h3>
        <p className="mt-3 text-slate-500 sm:text-lg">Fill out the form below and I&apos;ll get back to you as soon as possible.</p>

        <AnimatePresence mode="wait" initial={false}>
          {state === 'sent' ? (
            <motion.div
              key="sent"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="mt-8 flex flex-col items-center text-center gap-3 py-10"
              role="status"
            >
              <CheckCircle2 size={48} className="text-emerald-500" />
              <div className="text-xl font-bold text-slate-900">Message sent. Thank you!</div>
              <p className="text-slate-500">A confirmation is on its way to your inbox (check spam if you don&apos;t see it). I&apos;ll reply soon.</p>
              <button type="button" onClick={() => setState('idle')} className="mt-2 text-sm font-medium text-indigo-600 hover:underline">Send another message</button>
            </motion.div>
          ) : (
            <motion.form key="form" onSubmit={submit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-8 space-y-5" noValidate={false}>
              {/* Hidden from people; bots fill it in. */}
              <input type="text" name="website" value={f.website} onChange={set('website')} tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
              <div className="grid sm:grid-cols-2 gap-5">
                <label className="block">
                  <span className="block mb-2 font-medium text-slate-900">Name</span>
                  <input required minLength={2} maxLength={120} autoComplete="name" value={f.name} onChange={set('name')} placeholder="Your name" className={field} />
                </label>
                <label className="block">
                  <span className="block mb-2 font-medium text-slate-900">Email</span>
                  <input required type="email" maxLength={200} autoComplete="email" value={f.email} onChange={set('email')} placeholder="Your email" className={field} />
                </label>
              </div>
              <label className="block">
                <span className="block mb-2 font-medium text-slate-900">Subject</span>
                <input maxLength={200} value={f.subject} onChange={set('subject')} placeholder="Subject" className={field} />
              </label>
              <label className="block">
                <span className="block mb-2 font-medium text-slate-900">Message</span>
                <textarea required minLength={10} maxLength={5000} rows={6} value={f.message} onChange={set('message')} placeholder="Your message" className={`${field} resize-y min-h-[150px]`} />
              </label>

              {state === 'error' && (
                <div role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
                </div>
              )}

              <button
                type="submit"
                disabled={state === 'sending'}
                className="btn-gradient shine w-full inline-flex items-center justify-center gap-2 rounded-xl py-4 font-semibold text-base disabled:opacity-70"
              >
                {state === 'sending' ? <><Loader2 size={18} className="animate-spin" /> Sending…</> : <><Send size={18} /> Send Message</>}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </Reveal>
  )
}
