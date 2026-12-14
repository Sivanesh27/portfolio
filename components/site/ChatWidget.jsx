'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Sparkles, X, ArrowUp, RotateCcw, Square, Copy, Check, RefreshCw, Maximize2, Minimize2 } from 'lucide-react'
import { API_URL, fileUrl } from '@/lib/api'
import Markdown from './Markdown'
import { EASE } from './effects'

const STORE = 'portfolio-chat-v2'

const suggestions = (n) => [
  `Why should we hire ${n}?`,
  'Summarise the research work',
  `What has ${n} written on the blog?`,
  'What is HAI-Sentinel?',
  `What is ${n} working on now?`,
  'Explain explainable AI simply',
]

function Bubble({ m, last, busy, onCopy, onRegen, copied }) {
  const reduce = useReducedMotion()
  if (m.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] px-4 py-2.5 rounded-2xl rounded-br-md bg-gradient-to-br from-indigo-600 via-sky-600 to-teal-600 text-white shadow-[0_8px_20px_-10px_rgba(79,70,229,0.6)] whitespace-pre-wrap break-words">{m.content}</div>
      </div>
    )
  }
  const streaming = last && busy
  const reduce = useReducedMotion()
  return (
    <div className="group flex gap-2.5">
      <span className="mt-0.5 w-7 h-7 shrink-0 rounded-full grid place-items-center bg-gradient-to-br from-indigo-600 via-sky-600 to-teal-600 text-white shadow-md shadow-indigo-500/25 ring-2 ring-white"><Sparkles size={14} /></span>
      <div className="min-w-0 flex-1">
        <div className={`text-slate-700 ${m.content ? 'px-4 py-2.5 rounded-2xl rounded-tl-md bg-white border border-slate-200/80 shadow-sm' : ''}`}>
          {m.content ? <Markdown text={m.content} /> : null}
          {streaming && (
            m.content
              ? <span className="inline-block w-2 h-4 -mb-0.5 ml-0.5 bg-indigo-500 animate-pulse rounded-sm" />
              : <div role="status" aria-label="Assistant is typing" className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl rounded-tl-md bg-white border border-slate-200/80 shadow-sm">{[0, 1, 2].map((d) => <motion.span key={d} className="w-2 h-2 rounded-full bg-gradient-to-br from-indigo-500 to-teal-500" animate={reduce ? { opacity: [0.4, 1, 0.4] } : { y: [0, -5, 0], opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 0.9, delay: d * 0.15, ease: 'easeInOut' }} />)}</div>
          )}
        </div>
        {!streaming && m.content && !m.hello && (
          <div className={`mt-1 flex gap-1 text-slate-400 transition ${last ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
            <button onClick={onCopy} title="Copy" className="p-1.5 rounded-md hover:bg-slate-100 hover:text-slate-700">{copied ? <Check size={14} /> : <Copy size={14} />}</button>
            {last && <button onClick={onRegen} title="Regenerate" className="p-1.5 rounded-md hover:bg-slate-100 hover:text-slate-700"><RefreshCw size={14} /></button>}
          </div>
        )}
      </div>
    </div>
  )
}

export default function ChatWidget({ open, setOpen, profile = {} }) {
  const first = profile.shortName || 'me'
  const hello = { role: 'assistant', hello: true, content: `Hi! I'm **${first}'s AI assistant**. Ask me anything about ${first}'s **projects, research, experience, skills or blog posts**, or any general question you have.` }
  const [msgs, setMsgs] = useState([hello])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [big, setBig] = useState(false)
  const [copied, setCopied] = useState(-1)
  const scroller = useRef(null)
  const inputRef = useRef(null)
  const abortRef = useRef(null)
  const stick = useRef(true)
  const reduce = useReducedMotion()

  // Keep the conversation for this browser tab.
  useEffect(() => {
    try { const s = JSON.parse(sessionStorage.getItem(STORE) || 'null'); if (Array.isArray(s) && s.length) setMsgs(s) } catch {}
  }, [])
  useEffect(() => {
    if (!busy) try { sessionStorage.setItem(STORE, JSON.stringify(msgs.slice(-40))) } catch {}
  }, [msgs, busy])

  // Follow the stream unless the reader has scrolled up.
  useEffect(() => {
    const el = scroller.current
    if (el && stick.current) el.scrollTop = el.scrollHeight
  }, [msgs, busy])

  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 250) }, [open])
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setOpen])

  // auto-grow the textarea
  useEffect(() => {
    const t = inputRef.current
    if (!t) return
    t.style.height = 'auto'
    t.style.height = Math.min(t.scrollHeight, 160) + 'px'
  }, [input])

  const ask = async (history) => {
    setMsgs([...history, { role: 'assistant', content: '' }])
    setBusy(true)
    stick.current = true
    const ctrl = new AbortController()
    abortRef.current = ctrl
    const append = (t) => setMsgs((m) => { const c = [...m]; c[c.length - 1] = { ...c.at(-1), content: c.at(-1).content + t }; return c })
    try {
      if (!API_URL) throw new Error('The assistant is not connected yet.')
      const res = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stream: true, messages: history.filter((m) => !m.hello).map(({ role, content }) => ({ role, content })) }),
      })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw Object.assign(new Error(j.error || `Request failed (${res.status})`), { status: res.status })
      }
      const reader = res.body.getReader()
      const dec = new TextDecoder()
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        append(dec.decode(value, { stream: true }))
      }
    } catch (e) {
      if (e.name === 'AbortError') return
      const msg = e.status === 429 ? e.message
        : e.message === 'Failed to fetch' ? `I couldn't reach the server. It may be waking up, so please try again in ~30 seconds, or email **${profile.email || first}**.`
        : `Sorry, something went wrong (${e.message}). You can email **${profile.email || first}** directly.`
      setMsgs((m) => { const c = [...m]; c[c.length - 1] = { role: 'assistant', content: (c.at(-1).content ? c.at(-1).content + '\n\n' : '') + msg }; return c })
    } finally {
      setBusy(false)
      abortRef.current = null
    }
  }

  const send = (text) => {
    const q = (text ?? input).trim()
    if (!q || busy) return
    setInput('')
    ask([...msgs, { role: 'user', content: q }])
  }
  const stop = () => abortRef.current?.abort()
  const regen = () => {
    if (busy) return
    const idx = msgs.findLastIndex((m) => m.role === 'user')
    if (idx >= 0) ask(msgs.slice(0, idx + 1))
  }
  const copy = async (i) => {
    try { await navigator.clipboard.writeText(msgs[i].content); setCopied(i); setTimeout(() => setCopied(-1), 1400) } catch {}
  }
  const reset = () => { stop(); setMsgs([hello]); try { sessionStorage.removeItem(STORE) } catch {} }

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.div
            key="launcher"
            initial={reduce ? { opacity: 0 } : { scale: 0.4, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { scale: 0.4, opacity: 0, y: 20 }}
            transition={reduce ? { duration: 0.15 } : { type: 'spring', stiffness: 380, damping: 24 }}
            className="group fixed z-[75] bottom-5 right-5 sm:bottom-7 sm:right-7"
          >
            <span role="tooltip" className="pointer-events-none absolute right-0 bottom-full mb-3 hidden sm:block whitespace-nowrap rounded-xl glass-strong px-3 py-1.5 text-xs font-medium text-slate-700 opacity-0 translate-y-1 transition duration-200 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0">
              Ask about {first}&apos;s work
            </span>
            <span aria-hidden="true" className="absolute inset-0 rounded-full animate-ping motion-reduce:animate-none bg-indigo-400/30 pointer-events-none" style={{ animationDuration: '2.5s' }} />
            <span aria-hidden="true" className="absolute -inset-1 rounded-full bg-gradient-to-r from-indigo-500 via-sky-500 to-teal-500 opacity-40 blur-md animate-pulse-soft motion-reduce:animate-none pointer-events-none" />
            <motion.button
              whileHover={reduce ? undefined : { scale: 1.06, y: -2 }}
              whileTap={reduce ? undefined : { scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 400, damping: 18 }}
              onClick={() => setOpen(true)}
              aria-label="Open AI assistant"
              className="relative h-14 pl-4 pr-5 rounded-full inline-flex items-center gap-2 font-semibold text-sm btn-gradient shine"
            >
              <span aria-hidden="true" className="relative grid place-items-center"><Sparkles size={18} className={reduce ? '' : 'transition-transform duration-500 group-hover:rotate-12'} /></span>
              <span className="relative hidden sm:inline">Ask my AI</span><span className="relative sm:hidden">AI</span>
              <span aria-hidden="true" className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-white" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.92 }}
            transition={reduce ? { duration: 0.15 } : { type: 'spring', stiffness: 320, damping: 30, mass: 0.9 }}
            style={{ transformOrigin: 'bottom right' }}
            role="dialog"
            aria-label="AI assistant"
            className={`fixed z-[90] inset-0 sm:inset-auto sm:bottom-6 sm:right-6 sm:max-h-[calc(100svh-48px)] flex flex-col sm:rounded-3xl overflow-hidden bg-[#FAFAF8]/95 backdrop-blur-2xl border border-slate-200/80 shadow-[0_30px_80px_-20px_rgba(15,23,42,0.35)] transition-[width,height] duration-300 ${big ? 'sm:w-[min(760px,calc(100vw-48px))] sm:h-[calc(100svh-48px)]' : 'sm:w-[420px] sm:h-[640px]'}`}
          >
            <div className="relative overflow-hidden flex items-center gap-3 px-4 py-3 pt-[max(12px,env(safe-area-inset-top))] text-white bg-gradient-to-r from-indigo-600 via-sky-600 to-teal-600 animate-gradient motion-reduce:animate-none" style={{ backgroundSize: '200% 200%' }}>
              <span aria-hidden="true" className="absolute inset-0 noise opacity-40 pointer-events-none" />
              <span aria-hidden="true" className="absolute -top-10 -right-6 w-32 h-32 rounded-full bg-white/15 blur-2xl pointer-events-none" />
              <div className="relative shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={fileUrl(profile.photo) || '/profile.jpeg'} alt="" className="w-10 h-10 rounded-full object-cover object-top ring-2 ring-white/70" />
                <span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white" />
              </div>
              <div className="relative flex-1 min-w-0">
                <div className="font-semibold text-sm truncate">{first}&apos;s AI Assistant</div>
                <div className="text-[11px] text-white/85 truncate" aria-live="polite">{busy ? 'Typing…' : 'Portfolio, resume, blog & general questions'}</div>
              </div>
              <button onClick={() => setBig((v) => !v)} aria-label={big ? 'Smaller' : 'Larger'} title={big ? 'Smaller' : 'Larger'} className="relative hidden sm:inline-flex p-2 rounded-lg text-white/85 hover:text-white hover:bg-white/15 transition">{big ? <Minimize2 size={16} /> : <Maximize2 size={16} />}</button>
              <button onClick={reset} aria-label="New chat" title="New chat" className="relative p-2 rounded-lg text-white/85 hover:text-white hover:bg-white/15 transition"><RotateCcw size={16} /></button>
              <button onClick={() => setOpen(false)} aria-label="Close" className="relative p-2 rounded-lg text-white/85 hover:text-white hover:bg-white/15 transition"><X size={18} /></button>
            </div>

            <div
              ref={scroller}
              onScroll={(e) => { const el = e.currentTarget; stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60 }}
              className="flex-1 overflow-y-auto px-4 py-5 space-y-5 text-[14px] leading-relaxed"
            >
              <div className={big ? 'max-w-2xl mx-auto space-y-5' : 'space-y-5'}>
                {msgs.map((m, i) => (
                  <motion.div key={i} initial={reduce ? false : { opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.35, ease: EASE }} style={{ transformOrigin: m.role === 'user' ? 'bottom right' : 'top left' }}>
                    <Bubble m={m} last={i === msgs.length - 1} busy={busy} copied={copied === i} onCopy={() => copy(i)} onRegen={regen} />
                  </motion.div>
                ))}
                {msgs.length === 1 && !busy && (
                  <div className="pl-9">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Try asking</p>
                    <div className="flex flex-wrap gap-2">
                      {suggestions(first).map((s, k) => (
                        <motion.button
                          key={s}
                          type="button"
                          initial={reduce ? false : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.15 + k * 0.05, duration: 0.3, ease: EASE }}
                          whileHover={reduce ? undefined : { y: -2 }}
                          whileTap={reduce ? undefined : { scale: 0.96 }}
                          onClick={() => send(s)}
                          className="text-xs px-3 py-1.5 rounded-full border border-indigo-200 text-indigo-700 bg-white hover:bg-indigo-50 hover:border-indigo-300 hover:shadow-sm transition-colors text-left max-w-full break-words"
                        >
                          {s}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); send() }} className="p-3 border-t border-slate-200 pb-[max(12px,env(safe-area-inset-bottom))]">
              <div className={`flex items-end gap-2 p-1.5 pl-3.5 rounded-2xl bg-slate-50 border border-slate-200 focus-within:border-indigo-400 focus-within:bg-white transition ${big ? 'max-w-2xl mx-auto' : ''}`}>
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send() } }}
                  maxLength={4000}
                  placeholder="Message the assistant…"
                  className="flex-1 min-w-0 resize-none bg-transparent py-2 text-[16px] sm:text-sm text-slate-900 placeholder:text-slate-400 outline-none max-h-40"
                />
                {busy ? (
                  <button type="button" onClick={stop} aria-label="Stop" title="Stop" className="w-9 h-9 shrink-0 grid place-items-center rounded-xl bg-slate-900 text-white"><Square size={13} fill="currentColor" /></button>
                ) : (
                  <button type="submit" disabled={!input.trim()} aria-label="Send" className="w-9 h-9 shrink-0 grid place-items-center rounded-xl text-white bg-gradient-to-br from-indigo-600 via-sky-600 to-teal-600 shadow-md shadow-indigo-500/25 enabled:hover:scale-105 enabled:active:scale-95 disabled:opacity-35 disabled:shadow-none transition"><ArrowUp size={17} /></button>
                )}
              </div>
              <p className="mt-1.5 text-center text-[10.5px] text-slate-400">AI can make mistakes. Enter to send · Shift+Enter for a new line</p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
