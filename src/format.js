/*
 * How numbers, weights and dates are shown. The display settings (weight unit, date format, rounding of
 * planned weights) are module state, set from the stored data by store.js, so every screen reads
 * them without passing them around.
 */

export const round1 = (x) => Math.round(x * 10) / 10
export const fmt = (x) => (x == null || x === '' ? '–' : String(round1(x)))

// Weight unit shown next to every number: "kg" or "lbs". Only a label, numbers are never converted.
export const UNITS = ['kg', 'lbs']
let currentUnit = 'kg'
export const unit = () => currentUnit
export const setUnit = (u) => void (currentUnit = UNITS.includes(u) ? u : 'kg')
// Date format: 'dmy' (9.11.2026, default) or 'mdy' (11/9/2026, common in the US)
export const DATE_FORMATS = [
  { id: 'dmy', label: '31.12.' },
  { id: 'mdy', label: '12/31' },
]
let currentDateFormat = 'dmy'
export const dateFormat = () => currentDateFormat
export const setDateFormat = (f) => void (currentDateFormat = f === 'mdy' ? 'mdy' : 'dmy')
// Rounding of planned main-lift weights (1RM × %): to 0.1, whole units (default) or 2.5, either
// to the nearest step ('regular') or always up ('up', default)
export const ROUNDINGS = [0.1, 1, 2.5]
export const ROUNDING_MODES = [
  { id: 'regular' },
  { id: 'up' },
]
let currentRounding = 1
let currentRoundingMode = 'up'
export const rounding = () => currentRounding
export const roundingMode = () => currentRoundingMode
export const setRounding = (r) => void (currentRounding = ROUNDINGS.includes(r) ? r : 1)
export const setRoundingMode = (m) => void (currentRoundingMode = m === 'regular' ? 'regular' : 'up')
/**
 * Round to the chosen step: 85.6 -> 86 (whole) or 85 (2.5) regularly, 86 or 87.5 when rounding
 * up. The tiny tolerance keeps float noise (855.9999… steps) from rounding up a whole step.
 */
export const roundToStep = (x, step = currentRounding, mode = currentRoundingMode) =>
  round1((mode === 'up' ? Math.ceil(x / step - 1e-9) : Math.round(x / step)) * step)

/** 125 -> "2:05" */
/** Seconds as h:mm:ss (0:05:07). */
export const hms = (s) => {
  const n = Math.max(0, Math.floor(s))
  return `${Math.floor(n / 3600)}:${String(Math.floor(n / 60) % 60).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`
}
export const minSec = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export function addDays(isoDate, days) {
  const d = new Date(isoDate + 'T00:00:00')
  d.setDate(d.getDate() + days)
  return d
}
/** crypto.randomUUID only exists on https/localhost; phones on the local network use plain http. */
export const newId = () =>
  crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
/** Local date as "2026-11-21" */
export const isoDay = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const todayIso = () => isoDay(new Date())
/** "18:05" */

/** "2026-11-09" -> "9.11.2026", or in US format "11/9/2026" */
export const fmtDate = (iso) => {
  const [y, m, d] = iso.split('-')
  return dateFormat() === 'mdy' ? `${+m}/${+d}/${y}` : `${+d}.${+m}.${y}`
}

/** The title bar's subtitle of a finished workout: the day it was finished ("–" if unknown). */
export const finishedDate = (record) => (record.finishedAt ? fmtDate(record.finishedAt) : '–')
/** Two-digit year for tight spots: "9.11.26" or "11/9/26" */
export const fmtDateShort = (iso) => fmtDate(iso).replace(/(\d{2})(\d{2})$/, '$2')
