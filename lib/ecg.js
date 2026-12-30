// In-browser ECG toolkit: synthetic rhythm generator, Pan-Tompkins QRS detector,
// HRV metrics and a transparent rule-based rhythm classifier. Pure JS, no deps.

export const FS = 250

// ------------------------------------------------------------------ RNG
function rng(seed = 1) {
  let s = seed >>> 0
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }
}
const gauss = (r) => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) }

// ------------------------------------------------------------------ synth
export const PRESETS = {
  normal: { label: 'Normal sinus rhythm', hr: 72, hrv: 0.03 },
  brady: { label: 'Sinus bradycardia', hr: 46, hrv: 0.03 },
  tachy: { label: 'Sinus tachycardia', hr: 128, hrv: 0.015 },
  afib: { label: 'Atrial fibrillation', hr: 105, af: true },
  pvc: { label: 'Premature ventricular beats', hr: 76, hrv: 0.02, pvcEvery: 4 },
}

/** Generates `seconds` of a single-lead ECG (mV) for a preset. Returns Float32Array. */
export function synthesize(kind = 'normal', { seconds = 20, noise = 0.05, seed = 7 } = {}) {
  const cfg = PRESETS[kind] || PRESETS.normal
  const r = rng(seed)
  const n = Math.round(seconds * FS)
  const x = new Float32Array(n)
  const add = (t0, amp, width) => {
    const c = Math.round(t0 * FS), w = Math.ceil(width * FS * 4)
    for (let i = Math.max(0, c - w); i < Math.min(n, c + w); i++) {
      const d = (i / FS - t0) / width
      x[i] += amp * Math.exp(-0.5 * d * d)
    }
  }
  const base = 60 / cfg.hr
  let t = 0.4, beat = 0, lastRR = base
  while (t < seconds - 0.3) {
    let rr
    if (cfg.af) rr = Math.max(0.36, base * (0.55 + r() * 0.95))
    else rr = base * (1 + gauss(r) * cfg.hrv + 0.04 * Math.sin(t * 0.9)) // respiratory sinus arrhythmia
    const pvc = cfg.pvcEvery && beat > 1 && beat % cfg.pvcEvery === 0
    if (pvc) {
      // premature, wide, no P wave, discordant T, then compensatory pause
      const tp = t - lastRR * 0.38
      add(tp, 1.35, 0.03); add(tp + 0.06, -0.45, 0.03); add(tp + 0.3, -0.35, 0.07)
      t += lastRR * 0.62 + rr // compensatory pause keeps sinus timing
      beat++
      continue
    }
    if (!cfg.af) add(t - 0.17, 0.13, 0.025)        // P
    add(t - 0.035, -0.12, 0.009)                    // Q
    add(t, 1.0 + gauss(r) * 0.03, 0.011)            // R
    add(t + 0.035, -0.28, 0.011)                    // S
    add(t + 0.2 + 0.12 * Math.sqrt(rr), 0.3, 0.055) // T
    lastRR = rr
    t += rr
    beat++
  }
  for (let i = 0; i < n; i++) {
    const s = i / FS
    if (cfg.af) x[i] += 0.04 * Math.sin(2 * Math.PI * 6.1 * s) + 0.03 * Math.sin(2 * Math.PI * 7.3 * s + 1) // f-waves
    x[i] += 0.15 * Math.sin(2 * Math.PI * 0.25 * s)                       // baseline wander
    x[i] += noise * (gauss(r) * 0.6 + 0.5 * Math.sin(2 * Math.PI * 50 * s)) // EMG + mains hum
  }
  return x
}

// ------------------------------------------------------------------ filters
function biquad(x, b0, b1, b2, a1, a2) {
  const y = new Float32Array(x.length)
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0
  for (let i = 0; i < x.length; i++) {
    const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v
  }
  return y
}
function rbj(type, f0, fs, q = 0.707) {
  const w = (2 * Math.PI * f0) / fs, c = Math.cos(w), al = Math.sin(w) / (2 * q)
  const a0 = 1 + al
  if (type === 'lp') return [(1 - c) / 2 / a0, (1 - c) / a0, (1 - c) / 2 / a0, (-2 * c) / a0, (1 - al) / a0]
  return [(1 + c) / 2 / a0, -(1 + c) / a0, (1 + c) / 2 / a0, (-2 * c) / a0, (1 - al) / a0]
}
const reverse = (x) => Float32Array.from(x).reverse()
/** Zero-phase band-pass (forward + backward), so peaks don't shift in time. */
function bandpass(x, lo, hi, fs) {
  const hp = rbj('hp', lo, fs), lp = rbj('lp', hi, fs)
  const once = (s) => biquad(biquad(s, ...hp), ...lp)
  return reverse(once(reverse(once(x))))
}

// ------------------------------------------------------------------ Pan-Tompkins
/**
 * QRS detection after Pan & Tompkins (1985): band-pass 5-15 Hz → derivative →
 * squaring → 150 ms moving-window integration → adaptive dual thresholds with
 * search-back and a 200 ms refractory period.
 */
export function detectQRS(raw, fs = FS) {
  const n = raw.length
  const clean = bandpass(raw, 0.5, 40, fs) // display signal, baseline removed
  const bp = bandpass(raw, 5, 15, fs)
  const der = new Float32Array(n)
  for (let i = 2; i < n - 2; i++) der[i] = (2 * bp[i + 1] + bp[i + 2] - bp[i - 2] - 2 * bp[i - 1]) * (fs / 8)
  const sq = der.map((v) => v * v)
  const win = Math.round(0.15 * fs)
  const mwi = new Float32Array(n)
  let acc = 0
  for (let i = 0; i < n; i++) { acc += sq[i]; if (i >= win) acc -= sq[i - win]; mwi[i] = acc / win }

  // learning phase: first 2 s
  const learn = Math.min(n, 2 * fs)
  let spki = 0, npki = 0
  for (let i = 0; i < learn; i++) spki = Math.max(spki, mwi[i])
  spki *= 0.25
  for (let i = 0; i < learn; i++) npki += mwi[i]
  npki /= learn || 1
  let thr = npki + 0.25 * (spki - npki)

  const refractory = Math.round(0.2 * fs)
  const peaks = [], thrTrace = new Float32Array(n)
  let last = -refractory, rrAvg = 0
  const accept = (i, val) => {
    peaks.push(i); spki = 0.125 * val + 0.875 * spki
    if (peaks.length > 1) { const rr = peaks.at(-1) - peaks.at(-2); rrAvg = rrAvg ? 0.875 * rrAvg + 0.125 * rr : rr }
    last = i
  }
  for (let i = 1; i < n - 1; i++) {
    thrTrace[i] = thr
    if (!(mwi[i] > mwi[i - 1] && mwi[i] >= mwi[i + 1])) continue // local max
    if (i - last < refractory) continue
    if (mwi[i] > thr) accept(i, mwi[i])
    else npki = 0.125 * mwi[i] + 0.875 * npki
    // search-back for a missed beat when the gap is too long
    if (rrAvg && i - last > 1.66 * rrAvg) {
      let best = -1, bv = 0
      for (let k = last + refractory; k < i; k++) if (mwi[k] > thr * 0.5 && mwi[k] > bv && mwi[k] > mwi[k - 1] && mwi[k] >= mwi[k + 1]) { bv = mwi[k]; best = k }
      if (best > 0) { peaks.push(best); peaks.sort((a, b) => a - b); spki = 0.25 * bv + 0.75 * spki; last = Math.max(last, best) }
    }
    thr = npki + 0.25 * (spki - npki)
  }

  // Refine each detection to the true R apex on the cleaned signal (MWI lags ~ half its window).
  const back = Math.round(0.2 * fs), fwd = Math.round(0.05 * fs)
  const r = []
  for (const p of peaks) {
    let best = p, bv = -Infinity
    for (let k = Math.max(0, p - back); k < Math.min(n, p + fwd); k++) {
      const v = Math.abs(clean[k])
      if (v > bv) { bv = v; best = k }
    }
    if (!r.length || best - r.at(-1) > refractory) r.push(best)
  }
  return { r, clean, bp, mwi, thr: thrTrace }
}

// ------------------------------------------------------------------ HRV + rhythm
export function analyse(raw, fs = FS) {
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0
  const det = detectQRS(raw, fs)
  const rr = []
  for (let i = 1; i < det.r.length; i++) rr.push(((det.r[i] - det.r[i - 1]) / fs) * 1000)
  const mean = rr.reduce((a, b) => a + b, 0) / (rr.length || 1)
  const sd = Math.sqrt(rr.reduce((a, b) => a + (b - mean) ** 2, 0) / (rr.length || 1))
  const diffs = rr.slice(1).map((v, i) => v - rr[i])
  const rmssd = Math.sqrt(diffs.reduce((a, b) => a + b * b, 0) / (diffs.length || 1))
  const pnn50 = diffs.length ? (diffs.filter((d) => Math.abs(d) > 50).length / diffs.length) * 100 : 0
  const sorted = [...rr].sort((a, b) => a - b)
  const median = sorted[Math.floor(sorted.length / 2)] || mean

  // Premature beat = short RR followed by a long (compensatory) RR.
  const ectopic = []
  for (let i = 0; i < rr.length - 1; i++) if (rr[i] < 0.8 * median && rr[i + 1] > 1.12 * median) ectopic.push(i + 1)
  // Irregularity once ectopic pairs are removed.
  const keep = rr.filter((_, i) => !ectopic.includes(i) && !ectopic.includes(i + 1))
  const km = keep.reduce((a, b) => a + b, 0) / (keep.length || 1)
  const kcv = Math.sqrt(keep.reduce((a, b) => a + (b - km) ** 2, 0) / (keep.length || 1)) / (km || 1)
  const hr = mean ? 60000 / mean : 0

  let label, confidence, why, tone
  if (det.r.length < 4) {
    label = 'Not enough beats'; confidence = 0; tone = 'slate'
    why = 'Fewer than 4 heartbeats were found. Use a longer or cleaner recording.'
  } else if (kcv > 0.12 && pnn50 > 40 && ectopic.length < rr.length * 0.15) {
    label = 'Irregular rhythm: possible atrial fibrillation'; tone = 'red'
    confidence = Math.min(0.97, 0.6 + kcv * 1.2)
    why = `Beat-to-beat intervals are irregularly irregular (variation ${(kcv * 100).toFixed(0)}%, ${pnn50.toFixed(0)}% of successive intervals differ by more than 50 ms) with no repeating pattern.`
  } else if (ectopic.length >= 2) {
    label = 'Premature beats detected'; tone = 'amber'
    confidence = Math.min(0.95, 0.65 + ectopic.length * 0.05)
    why = `${ectopic.length} early beats were each followed by a compensatory pause, a pattern typical of premature (ectopic) beats. The underlying rhythm is otherwise regular.`
  } else if (hr < 60) {
    label = 'Sinus bradycardia'; tone = 'sky'
    confidence = Math.min(0.96, 0.7 + (60 - hr) / 60)
    why = `Regular rhythm at ${hr.toFixed(0)} bpm, below the 60 bpm resting threshold. This is common in athletes and during sleep.`
  } else if (hr > 100) {
    label = 'Sinus tachycardia'; tone = 'amber'
    confidence = Math.min(0.96, 0.7 + (hr - 100) / 100)
    why = `Regular rhythm at ${hr.toFixed(0)} bpm, above 100 bpm. Typical causes are exercise, stress, fever or caffeine.`
  } else {
    label = 'Normal sinus rhythm'; tone = 'emerald'
    confidence = Math.max(0.7, Math.min(0.97, 0.95 - kcv))
    why = `Regular rhythm at ${hr.toFixed(0)} bpm, within the normal 60-100 bpm range, with healthy beat-to-beat variation.`
  }
  const ms = typeof performance !== 'undefined' ? performance.now() - t0 : 0
  return { ...det, rr, hr, sdnn: sd, rmssd, pnn50, cv: kcv, ectopic, label, confidence, why, tone, ms, samples: raw.length }
}

/** Parse a CSV/TXT of samples: first numeric value on each line (or comma/space separated single row). */
export function parseSignal(text) {
  const lines = String(text).split(/\r?\n/).filter((l) => l.trim())
  let vals = []
  if (lines.length <= 2) vals = lines.join(',').split(/[,;\s]+/).map(Number).filter(Number.isFinite)
  else for (const l of lines) {
    const cells = l.split(/[,;\t ]+/).map(Number).filter(Number.isFinite)
    if (cells.length) vals.push(cells[cells.length > 1 ? 1 : 0]) // "time,value" → value
  }
  const f = new Float32Array(vals)
  // normalise to ~mV range so thresholds and plotting behave
  let mx = 0
  for (const v of f) mx = Math.max(mx, Math.abs(v))
  if (mx > 5) for (let i = 0; i < f.length; i++) f[i] /= mx
  return f
}
