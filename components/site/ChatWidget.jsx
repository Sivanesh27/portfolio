'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, X, Send, RotateCcw } from 'lucide-react'
import { api, API_URL, fileUrl } from '@/lib/api'

const suggestions = (n) => [
  `Why should we hire ${n}?`,
  'Summarise the research work',
  'What is HAI-Sentinel?',
  `What is ${n} working on now?`,
  'Which ML frameworks are used?',
]

// Renders **bold**, links and "- " / "• " bullets without injecting HTML.
function Rich({ text }) {
  const inline = (s, k) =>
    s.split(/(\*\*[^*]+\*\*|https?:\/\/[^\s)]+)/g).map((part, i) => {
      if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={`${k}-${i}`} className="text-slate-900 font-semibold">{part.slice(2, -2)}</strong>
      if (/^https?:\/\//.test(part)) return <a key={`${k}-${i}`} href={part} target="_blank" rel="noopener noreferrer" className="text-indigo-600 underline break-all">{part.replace(/^https?:\/\//, '')}</a>
      return part
    })
  return (
    <div className="space-y-1.5">
      {String(text).split('\n').filter((l) => l.trim()).map((line, i) => {
        const b = line.match(/^\s*(?:[-•*]|\d+\.)\s+(.*)$/)
        return b ? (
          <div key={i} className="flex gap-2"><span className="mt-2 w-1 h-1 rounded-full bg-indigo-500 shrink-0" /><span>{inline(b[1], i)}</span></div>
        ) : (
          <p key={i}>{inline(line, i)}</p>
        )
      })}
    </div>
  )
}

export default function ChatWidget({ open, setOpen, profile = {} }) {
  const first = profile.shortName || 'me'
  const hello = { role: 'assistant', content: `Hi! I'm ${first}'s AI assistant. Ask me anything about **projects, research, experience or skills**.` }
  const [msgs, setMsgs] = useState([hello])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const endRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, busy])
  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 250) }, [open])
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setOpen])

  const send = async (text) => {
    const q = (text ?? input).trim()
    if (!q || busy) return
    const next = [...msgs, { role: 'user', content: q }]
    setMsgs(next)
    setInput('')
    setBusy(true)
    try {
      if (!API_URL) throw new Error('The assistant is not connected yet.')
      const { reply } = await api('/api/chat', { method: 'POST', body: { messages: next.slice(1) } })
      setMsgs((m) => [...m, { role: 'assistant', content: reply }])
    } catch (e) {
      const msg = e.status === 429 ? e.message : `Sorry, I couldn't answer just now${e.message ? ` (${e.message})` : ''}. You can email ${profile.email || first} directly.`
      setMsgs((m) => [...m, { role: 'assistant', content: msg }])
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setOpen(true)}
            aria-label="Open AI assistant"
            className="fixed z-[75] bottom-5 right-5 sm:bottom-7 sm:right-7 h-14 pl-4 pr-5 rounded-full inline-flex items-center gap-2 font-semibold text-sm text-white bg-gradient-to-r from-indigo-600 to-teal-600 shadow-[0_10px_30px_-8px_rgba(79,70,229,0.55)]"
          >
            <span className="absolute inset-0 rounded-full animate-ping bg-indigo-400/30 pointer-events-none" style={{ animationDuration: '2.5s' }} />
            <Sparkles size={18} /> <span className="hidden sm:inline">Ask my AI</span><span className="sm:hidden">AI</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-label="AI assistant"
            className="fixed z-[90] inset-0 sm:inset-auto sm:bottom-6 sm:right-6 sm:w-[400px] sm:h-[600px] sm:max-h-[calc(100svh-48px)] flex flex-col sm:rounded-3xl overflow-hidden bg-white/95 backdrop-blur-2xl border border-slate-200 shadow-2xl"
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 bg-gradient-to-r from-indigo-50 to-teal-50">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={fileUrl(profile.photo) || '/profile.jpeg'} alt="" className="w-10 h-10 rounded-full object-cover object-top border border-slate-200" />
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-slate-900 text-sm">{first}&apos;s AI Assistant</div>
                <div className="text-[11px] text-slate-400">Answers from this portfolio & resume</div>
              </div>
              <button onClick={() => setMsgs([hello])} aria-label="Restart chat" className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"><RotateCcw size={16} /></button>
              <button onClick={() => setOpen(false)} aria-label="Close" className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"><X size={18} /></button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 text-[14px] leading-relaxed">
              {msgs.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl ${m.role === 'user' ? 'bg-gradient-to-r from-indigo-600 to-teal-600 text-white rounded-br-md' : 'bg-slate-50 border border-slate-200 text-slate-700 rounded-bl-md'}`}>
                    {m.role === 'user' ? m.content : <Rich text={m.content} />}
                  </div>
                </motion.div>
              ))}
              {busy && (
                <div className="flex gap-1.5 px-4 py-3 w-fit rounded-2xl bg-slate-50 border border-slate-200">
                  {[0, 1, 2].map((d) => <motion.span key={d} className="w-1.5 h-1.5 rounded-full bg-indigo-500" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: d * 0.15 }} />)}
                </div>
              )}
              {msgs.length === 1 && !busy && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {suggestions(first).map((s) => (
                    <button key={s} onClick={() => send(s)} className="text-xs px-3 py-1.5 rounded-full border border-indigo-200 text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition">{s}</button>
                  ))}
                </div>
              )}
              <div ref={endRef} />
            </div>

            <form onSubmit={(e) => { e.preventDefault(); send() }} className="p-3 border-t border-slate-200 flex gap-2 pb-[max(12px,env(safe-area-inset-bottom))]">
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={1000}
                placeholder="Ask about projects, research, skills…"
                className="flex-1 min-w-0 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-[16px] sm:text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-400"
              />
              <button type="submit" disabled={busy || !input.trim()} aria-label="Send" className="px-3.5 rounded-xl text-white bg-gradient-to-r from-indigo-600 to-teal-600 disabled:opacity-40 transition"><Send size={17} /></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
