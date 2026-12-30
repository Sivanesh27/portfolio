'use client'

import { useEffect, useState } from 'react'
import { Sun, Moon } from 'lucide-react'

export function setTheme(dark) {
  document.documentElement.classList.toggle('dark', dark)
  try { localStorage.setItem('theme', dark ? 'dark' : 'light') } catch {}
  window.dispatchEvent(new Event('themechange'))
}

export default function ThemeToggle({ className = '' }) {
  const [dark, setDark] = useState(null)
  useEffect(() => {
    const sync = () => setDark(document.documentElement.classList.contains('dark'))
    sync()
    window.addEventListener('themechange', sync)
    return () => window.removeEventListener('themechange', sync)
  }, [])
  return (
    <button
      type="button"
      onClick={() => setTheme(!dark)}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
      className={`relative grid place-items-center w-9 h-9 rounded-full text-slate-700 hover:bg-white/70 transition-colors ${className}`}
    >
      {dark === null ? <span className="w-[18px] h-[18px]" /> : dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  )
}
