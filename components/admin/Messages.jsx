'use client'

import { useCallback, useEffect, useState } from 'react'
import { Mail, Trash2, Loader2, RefreshCw, Reply, Check, Inbox, CircleDot } from 'lucide-react'
import { api } from '@/lib/api'

const when = (d) => new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export default function Messages({ token, notify, onAuthFail, onUnread }) {
  const [items, setItems] = useState(null)
  const [open, setOpen] = useState(null)
  const [busy, setBusy] = useState(false)

  const fail = (e) => { if (!onAuthFail(e)) notify(e.message, false) }

  const load = useCallback(async () => {
    setBusy(true)
    try {
      const list = await api('/api/messages', { token })
      setItems(list)
      onUnread?.(list.filter((m) => !m.read).length)
    } catch (e) { fail(e) } finally { setBusy(false) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])
  useEffect(() => { load() }, [load])

  const setRead = async (m, read) => {
    try {
      await api(`/api/messages/${m._id}`, { method: 'PATCH', token, body: { read } })
      setItems((xs) => {
        const next = xs.map((x) => (x._id === m._id ? { ...x, read } : x))
        onUnread?.(next.filter((x) => !x.read).length)
        return next
      })
    } catch (e) { fail(e) }
  }

  const toggle = (m) => {
    setOpen((o) => (o === m._id ? null : m._id))
    if (!m.read) setRead(m, true)
  }

  const remove = async (m) => {
    if (!confirm(`Delete the message from ${m.name}?`)) return
    try {
      await api(`/api/messages/${m._id}`, { method: 'DELETE', token })
      setItems((xs) => {
        const next = xs.filter((x) => x._id !== m._id)
        onUnread?.(next.filter((x) => !x.read).length)
        return next
      })
      notify('Message deleted')
    } catch (e) { fail(e) }
  }

  if (!items) return <div className="flex items-center gap-2 text-slate-600"><Loader2 size={16} className="animate-spin" /> Loading messages…</div>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-600">{items.length} message{items.length === 1 ? '' : 's'} · {items.filter((m) => !m.read).length} unread</p>
        <button onClick={load} disabled={busy} className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-lg bg-slate-200 hover:bg-slate-300">
          <RefreshCw size={14} className={busy ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {items.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-16 text-slate-500">
          <Inbox size={36} /> No messages yet. They appear here when someone uses the contact form.
        </div>
      )}

      <ul className="space-y-2">
        {items.map((m) => (
          <li key={m._id} className={`rounded-2xl border transition ${m.read ? 'border-slate-200 bg-white' : 'border-indigo-400 bg-indigo-50'}`}>
            <button onClick={() => toggle(m)} className="w-full text-left p-4 flex items-start gap-3">
              {m.read ? <Mail size={16} className="mt-1 text-slate-500 shrink-0" /> : <CircleDot size={16} className="mt-1 text-indigo-600 shrink-0" />}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className={`truncate ${m.read ? 'text-slate-700' : 'font-semibold text-slate-900'}`}>{m.name}</span>
                  <span className="text-xs text-slate-500">{when(m.createdAt)}</span>
                </div>
                <div className="text-sm text-slate-600 truncate">{m.subject || '(no subject)'} · {m.email}</div>
                {open !== m._id && <div className="text-sm text-slate-500 truncate">{m.message}</div>}
              </div>
            </button>
            {open === m._id && (
              <div className="px-4 pb-4 pl-11 space-y-3">
                <p className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed">{m.message}</p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + (m.subject || 'your message'))}`}
                    className="inline-flex items-center gap-2 text-sm font-semibold px-3 py-2 rounded-lg text-white bg-gradient-to-r from-indigo-600 to-violet-600"
                  >
                    <Reply size={14} /> Reply
                  </a>
                  <button onClick={() => setRead(m, !m.read)} className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-lg bg-slate-200 hover:bg-slate-300">
                    <Check size={14} /> Mark {m.read ? 'unread' : 'read'}
                  </button>
                  <button onClick={() => remove(m)} className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-lg text-red-600 hover:bg-red-500/10">
                    <Trash2 size={14} /> Delete
                  </button>
                  <span className="self-center text-xs text-slate-500">{m.emailed ? 'Email notification sent' : 'No email sent (check mail settings on Render)'}</span>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
