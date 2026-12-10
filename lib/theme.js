import {
  Brain, Activity, Microscope, Wind, BarChart3, Shield, Cpu, Code2, Eye, Mail, Pill,
  Waves, Radio, Atom, Bot, FlaskConical, Trophy, Award, Star, Sparkles, BookOpen, Database,
} from 'lucide-react'

// Hand-tuned accents that all read well on the dark background. Items without
// a custom colour get the next one in this list, so new cards are coloured
// automatically and neighbours never clash.
export const PALETTE = ['#4F46E5', '#0D9488', '#0284C7', '#7C3AED', '#D97706', '#DB2777', '#059669', '#2563EB', '#C026D3', '#0891B2']

export const colorFor = (item, i = 0) =>
  item?.color && /^#[0-9a-f]{6}$/i.test(item.color) ? item.color : PALETTE[((i % PALETTE.length) + PALETTE.length) % PALETTE.length]

export const alpha = (hex, a) => {
  const h = /^#[0-9a-f]{6}$/i.test(hex || '') ? hex : '#22D3EE'
  const n = parseInt(h.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

export function hslToHex(h, s, l) {
  s /= 100; l /= 100
  const k = (n) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return '#' + [f(0), f(8), f(4)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('')
}

export function hexToHue(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return 190
  const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min
  if (!d) return 0
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return Math.round(h * 60 + 360) % 360
}

// Pick an icon from the words in an item, so new projects get a fitting one.
const RULES = [
  [/eeg|brain|neuro|cognitive/i, Brain],
  [/mri|ct|x-?ray|imaging|radiolog|skin|lesion|cancer|liver|scan/i, Microscope],
  [/drug|pharma|medic|sanjeevani/i, Pill],
  [/infection|hospital|health|clinical|patient|vault/i, Activity],
  [/surveil|cctv|vision|yolo|camera/i, Eye],
  [/mail|gmail|email/i, Mail],
  [/agent|copilot|trust|llm|chat/i, Bot],
  [/wind|turbine|air|fan|halo/i, Wind],
  [/thz|terahertz|graphene|optic|antenna/i, Waves],
  [/iot|esp32|sensor|hardware|embedded/i, Cpu],
  [/signal|radio/i, Radio],
  [/data|analytics|metric|nba/i, BarChart3],
  [/security|secure|shield/i, Shield],
  [/research|physics|material/i, Atom],
  [/lab|experiment/i, FlaskConical],
]
export function iconFor(item) {
  const text = [item?.name, item?.title, item?.subtitle, item?.category, ...(item?.tech || [])].join(' ')
  for (const [re, Icon] of RULES) if (re.test(text)) return Icon
  return Code2
}

const AWARD_RULES = [
  [/winner|1st|first|gold/i, Trophy],
  [/top|finalist|rank|air/i, Award],
  [/certif|mongodb/i, Database],
  [/ambassador|google/i, Sparkles],
  [/book|publish/i, BookOpen],
]
export function awardIcon(item) {
  const t = `${item?.title} ${item?.detail}`
  for (const [re, Icon] of AWARD_RULES) if (re.test(t)) return Icon
  return Star
}
