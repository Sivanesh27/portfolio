'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Check, Copy } from 'lucide-react'

/*
 * Small, safe Markdown renderer for chat replies (no HTML injection).
 * Supports: headings, paragraphs, **bold**, *italic*, ~~strike~~, `code`,
 * fenced code blocks, links, bare URLs, bullet / numbered / nested lists,
 * blockquotes, tables and horizontal rules. Works on partial (streaming) text.
 */

function CodeBlock({ lang, code }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1400) } catch {}
  }
  return (
    <div className="my-2 rounded-xl overflow-hidden border border-slate-800 bg-slate-900">
      <div className="flex items-center justify-between px-3 py-1.5 text-[11px] text-slate-400 bg-slate-800/80">
        <span className="font-mono">{lang || 'code'}</span>
        <button type="button" onClick={copy} className="inline-flex items-center gap-1 hover:text-white transition">
          {copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
        </button>
      </div>
      <pre className="p-3 overflow-x-auto text-[12.5px] leading-relaxed text-slate-100"><code className="font-mono">{code}</code></pre>
    </div>
  )
}

const INLINE = /(`[^`\n]+`|\*\*[^*\n]+\*\*|__[^_\n]+__|~~[^~\n]+~~|\*[^*\s][^*\n]*\*|_[^_\s][^_\n]*_|\[[^\]\n]+\]\([^)\s]+\)|https?:\/\/[^\s)<]+)/g

function SmartLink({ href, children }) {
  const safe = /^(https?:|mailto:|\/|#)/i.test(href) ? href : '#'
  if (safe.startsWith('/')) return <Link href={safe} className="text-indigo-600 font-medium underline underline-offset-2 hover:text-indigo-800">{children}</Link>
  return <a href={safe} target="_blank" rel="noopener noreferrer" className="text-indigo-600 underline underline-offset-2 break-words hover:text-indigo-800">{children}</a>
}

function inline(text, key = 'i') {
  return String(text).split(INLINE).map((part, i) => {
    const k = `${key}-${i}`
    if (!part) return null
    if (/^`[^`]+`$/.test(part)) return <code key={k} className="px-1.5 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[0.88em] font-mono text-violet-700">{part.slice(1, -1)}</code>
    if (/^(\*\*|__).+\1$/.test(part)) return <strong key={k} className="font-semibold text-slate-900">{inline(part.slice(2, -2), k)}</strong>
    if (/^~~.+~~$/.test(part)) return <del key={k}>{inline(part.slice(2, -2), k)}</del>
    if (/^(\*|_).+\1$/.test(part)) return <em key={k}>{inline(part.slice(1, -1), k)}</em>
    const m = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
    if (m) return <SmartLink key={k} href={m[2]}>{inline(m[1], k)}</SmartLink>
    if (/^https?:\/\//.test(part)) return <SmartLink key={k} href={part}>{part.replace(/^https?:\/\/(www\.)?/, '')}</SmartLink>
    return part
  })
}

const isTableSep = (l) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l)
const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
const LIST = /^(\s*)([-*+•]|\d+[.)])\s+(.*)$/

function parseList(lines, start) {
  // Returns [element, nextIndex]
  const items = []
  const baseIndent = lines[start].match(LIST)[1].length
  const ordered = /\d/.test(lines[start].match(LIST)[2])
  let i = start
  while (i < lines.length) {
    const m = lines[i].match(LIST)
    if (!m || m[1].length < baseIndent) {
      // continuation line of the previous item
      if (lines[i].trim() && !m && /^\s{2,}/.test(lines[i]) && items.length) { items.at(-1).text += ' ' + lines[i].trim(); i++; continue }
      break
    }
    if (m[1].length > baseIndent) {
      const [sub, next] = parseList(lines, i)
      items.at(-1).sub = sub
      i = next
      continue
    }
    items.push({ text: m[3] })
    i++
  }
  const Tag = ordered ? 'ol' : 'ul'
  const el = (
    <Tag key={`l${start}`} className={`${ordered ? 'list-decimal' : 'list-disc'} pl-5 space-y-1 marker:text-indigo-500`}>
      {items.map((it, j) => <li key={j} className="pl-0.5">{inline(it.text, `li${start}-${j}`)}{it.sub}</li>)}
    </Tag>
  )
  return [el, i]
}

export default function Markdown({ text }) {
  const lines = String(text || '').replace(/\r/g, '').split('\n')
  const out = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]

    // fenced code (also renders an unfinished block while streaming)
    const fence = line.match(/^\s*```\s*([\w+-]*)/)
    if (fence) {
      const body = []
      i++
      while (i < lines.length && !/^\s*```/.test(lines[i])) body.push(lines[i++])
      i++
      out.push(<CodeBlock key={`c${i}`} lang={fence[1]} code={body.join('\n')} />)
      continue
    }
    if (!line.trim()) { i++; continue }

    const h = line.match(/^(#{1,6})\s+(.*)$/)
    if (h) {
      const size = h[1].length <= 2 ? 'text-[16px]' : 'text-[15px]'
      out.push(<div key={`h${i}`} className={`${size} font-bold text-slate-900 mt-2`}>{inline(h[2], `h${i}`)}</div>)
      i++; continue
    }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { out.push(<hr key={`r${i}`} className="border-slate-200 my-2" />); i++; continue }

    if (line.includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const head = cells(line)
      i += 2
      const rows = []
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) rows.push(cells(lines[i++]))
      out.push(
        <div key={`t${i}`} className="my-1 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-[13px]">
            <thead className="bg-slate-50"><tr>{head.map((c, j) => <th key={j} className="px-3 py-2 text-left font-semibold text-slate-900 border-b border-slate-200">{inline(c, `th${j}`)}</th>)}</tr></thead>
            <tbody>{rows.map((r, ri) => <tr key={ri} className="border-t border-slate-100">{r.map((c, j) => <td key={j} className="px-3 py-2 align-top">{inline(c, `td${ri}-${j}`)}</td>)}</tr>)}</tbody>
          </table>
        </div>,
      )
      continue
    }

    if (/^\s*>/.test(line)) {
      const q = []
      while (i < lines.length && /^\s*>/.test(lines[i])) q.push(lines[i++].replace(/^\s*>\s?/, ''))
      out.push(<blockquote key={`q${i}`} className="border-l-[3px] border-indigo-400 pl-3 text-slate-500 italic">{inline(q.join(' '), `q${i}`)}</blockquote>)
      continue
    }

    if (LIST.test(line)) {
      const [el, next] = parseList(lines, i)
      out.push(el)
      i = next
      continue
    }

    // paragraph: gather consecutive plain lines
    const para = [line]
    i++
    while (i < lines.length && lines[i].trim() && !LIST.test(lines[i]) && !/^(#{1,6}\s|\s*```|\s*>)/.test(lines[i]) && !(lines[i].includes('|') && isTableSep(lines[i + 1] || ''))) para.push(lines[i++])
    out.push(<p key={`p${i}`}>{para.map((l, j) => <span key={j}>{j > 0 && <br />}{inline(l, `p${i}-${j}`)}</span>)}</p>)
  }
  return <div className="space-y-2.5 break-words">{out}</div>
}
