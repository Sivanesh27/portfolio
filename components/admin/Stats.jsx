'use client'

import { useCallback, useEffect, useState } from 'react'
import { Loader2, RefreshCw, Eye, Users, MessageSquare, Mail, Smartphone, Monitor } from 'lucide-react'
import { api } from '@/lib/api'

const fmtDay = (d) => new Date(d + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short' })

function Bars({ series, keyA, keyB, colorA = '#4F46E5', colorB = '#0D9488', labelA, labelB }) {
  const max = Math.max(1, ...series.map((d) => Math.max(d[keyA] || 0, keyB ? d[keyB] || 0 : 0)))
  const w = 100 / series.length
  return (
    <div>
      <div className="flex items-center gap-4 text-xs text-slate-500 mb-2">
        <span className="inline-flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-sm" style={{ background: colorA }} />{labelA}</span>
        {keyB && <span className="inline-flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-sm" style={{ background: colorB }} />{labelB}</span>}
      </div>
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="w-full h-44" role="img" aria-label={`${labelA} per day`}>
        {[0.25, 0.5, 0.75].map((g) => <line key={g} x1="0" x2="100" y1={40 * g} y2={40 * g} stroke="currentColor" strokeOpacity=".08" strokeWidth=".2" />)}
        {series.map((d, i) => {
          const a = ((d[keyA] || 0) / max) * 38, b = keyB ? ((d[keyB] || 0) / max) * 38 : 0
          return (
            <g key={d.day}>
              <title>{`${fmtDay(d.day)}: ${d[keyA] || 0} ${labelA}${keyB ? `, ${d[keyB] || 0} ${labelB}` : ''}`}</title>
              <rect x={i * w + w * 0.12} y={40 - a} width={w * (keyB ? 0.38 : 0.76)} height={a} rx=".4" fill={colorA} />
              {keyB && <rect x={i * w + w * 0.5} y={40 - b} width={w * 0.38} height={b} rx=".4" fill={colorB} />}
            </g>
          )
        })}
      </svg>
      <div className="flex justify-between text-[10px] text-slate-400 mt-1">
        <span>{fmtDay(series[0].day)}</span><span>{fmtDay(series[Math.floor(series.length / 2)].day)}</span><span>{fmtDay(series.at(-1).day)}</span>
      </div>
    </div>
  )
}

function TopList({ title, rows, empty, format = (k) => k }) {
  const max = Math.max(1, ...rows.map((r) => r[1]))
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <h3 className="text-sm font-semibold text-slate-700 mb-3">{title}</h3>
      {rows.length === 0 ? <p className="text-sm text-slate-400">{empty}</p> : (
        <ul className="space-y-2">
          {rows.map(([k, v]) => (
            <li key={k} className="relative">
              <div className="absolute inset-y-0 left-0 rounded-md bg-indigo-50" style={{ width: `${(v / max) * 100}%` }} />
              <div className="relative flex justify-between gap-3 px-2 py-1 text-sm">
                <span className="truncate text-slate-700">{format(k)}</span><span className="font-semibold tabular-nums text-slate-900">{v}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function Stats({ token, notify, onAuthFail }) {
  const [days, setDays] = useState(30)
  const [s, setS] = useState(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setBusy(true)
    try { setS(await api(`/api/stats?days=${days}`, { token })) } catch (e) { if (!onAuthFail(e)) notify(e.message, false) } finally { setBusy(false) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days, token])
  useEffect(() => { load() }, [load])

  if (!s) return <div className="flex items-center gap-2 text-slate-500"><Loader2 size={16} className="animate-spin" /> Loading stats…</div>

  const cards = [
    { label: 'Page views', value: s.totals.views, icon: Eye, c: '#4F46E5' },
    { label: 'Visitors (daily unique)', value: s.totals.visitors, icon: Users, c: '#0284C7' },
    { label: 'AI chat questions', value: s.totals.chats, icon: MessageSquare, c: '#7C3AED' },
    { label: 'Contact messages', value: s.totals.messages, icon: Mail, c: '#0D9488' },
  ]
  const dev = Object.fromEntries(s.devices)
  const devTotal = (dev.mobile || 0) + (dev.desktop || 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 p-1 rounded-full bg-slate-100">
          {[7, 30, 90].map((d) => (
            <button key={d} onClick={() => setDays(d)} className={`px-3 py-1 rounded-full text-xs font-semibold ${days === d ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}>{d} days</button>
          ))}
        </div>
        <button onClick={load} disabled={busy} className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-lg bg-slate-200 hover:bg-slate-300">
          <RefreshCw size={14} className={busy ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs text-slate-500"><c.icon size={14} style={{ color: c.c }} />{c.label}</div>
            <div className="mt-1 text-3xl font-black text-slate-900 tabular-nums">{c.value.toLocaleString()}</div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-700">
        <h3 className="text-sm font-semibold mb-3">Traffic</h3>
        <Bars series={s.series} keyA="views" keyB="visitors" labelA="views" labelB="visitors" />
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-700">
          <h3 className="text-sm font-semibold mb-3">Engagement</h3>
          <Bars series={s.series} keyA="chats" keyB="messages" colorA="#7C3AED" colorB="#0D9488" labelA="AI questions" labelB="messages" />
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Devices (new visitors)</h3>
          {devTotal === 0 ? <p className="text-sm text-slate-400">No data yet.</p> : (
            <div className="space-y-3">
              {[['mobile', Smartphone, '#0284C7'], ['desktop', Monitor, '#4F46E5']].map(([k, I, c]) => (
                <div key={k}>
                  <div className="flex justify-between text-sm text-slate-700"><span className="inline-flex items-center gap-2 capitalize"><I size={14} style={{ color: c }} />{k}</span><span className="font-semibold">{Math.round(((dev[k] || 0) / devTotal) * 100)}%</span></div>
                  <div className="mt-1 h-2 rounded-full bg-slate-100 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${((dev[k] || 0) / devTotal) * 100}%`, background: c }} /></div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <TopList title="Most-viewed projects" rows={s.projects} empty="No project views yet." format={(k) => k.replace(/-/g, ' ')} />
        <TopList title="Top pages" rows={s.pages} empty="No page views yet." format={(k) => k.replace(/_/g, '.')} />
        <TopList title="Where visitors come from" rows={s.refs} empty="No referrers yet." />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <h3 className="text-sm font-semibold text-slate-700 mb-3">Latest questions asked to your AI assistant</h3>
        {s.questions.length === 0 ? <p className="text-sm text-slate-400">No questions yet.</p> : (
          <ul className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
            {s.questions.map((q, i) => (
              <li key={i} className="py-2.5 flex gap-3 text-sm">
                <span className="text-slate-400 text-xs whitespace-nowrap pt-0.5 tabular-nums">{new Date(q.at).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}</span>
                <span className="text-slate-700">{q.q}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="text-xs text-slate-400">Counted by your own backend: no cookies, no third parties, bots and Do-Not-Track browsers skipped. Stored as one small record per day, plus the latest 300 chat questions. Google Analytics still runs alongside for deeper reports.</p>
    </div>
  )
}
