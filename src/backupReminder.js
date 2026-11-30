import { readChoice, readItem, writeItem } from './deviceStorage'

/*
 * The backup reminder setting: how the app reminds you to export a backup, and how often. Kept on
 * this device only (deviceStorage.js), since the reminder is about this device's data. Push
 * notifications need a server to send them, which the app doesn't have, so that choice is listed
 * but can't be picked yet.
 */
export const REMINDER_MODES = ['off', 'in-app', 'push']
export const PUSH_AVAILABLE = false
export const REMINDER_EVERY = ['daily', 'session', 'weekly', 'monthly']

const MODE_KEY = 'backup-reminder'
const EVERY_KEY = 'backup-reminder-every'

/** 'off' (the default), 'in-app', or 'push' once a server exists. */
export function getReminderMode() {
  const mode = readChoice(MODE_KEY, REMINDER_MODES, 'off')
  return mode === 'push' && !PUSH_AVAILABLE ? 'off' : mode
}
export function setReminderMode(mode) {
  if (mode === 'push' && !PUSH_AVAILABLE) return
  writeItem(MODE_KEY, mode === 'off' ? null : mode)
}

/** How often the in-app reminder comes: 'daily', 'session' (after every session), 'weekly' (the default) or 'monthly'. */
export const getReminderEvery = () => readChoice(EVERY_KEY, REMINDER_EVERY, 'weekly')
export const setReminderEvery = (every) => writeItem(EVERY_KEY, every)

/*
 * When the in-app reminder is due. The reminder looks at a baseline: when the last backup was
 * exported, or the reminder last skipped, and how many sessions were finished then. It is due when
 * work has been finished since the baseline and the interval has passed ("after every session":
 * as soon as one more session is finished). With nothing finished yet there is nothing to lose,
 * so it stays quiet. The baseline is kept on this device only, like the rest of the setting.
 */
const BASELINE_KEY = 'backup-baseline'
const DAY = 24 * 60 * 60 * 1000
export const INTERVAL_DAYS = { daily: 1, weekly: 7, monthly: 30 }

/** All finished sessions of all cycles. */
export const finishedSessionCount = (state) => state.cycles.reduce((n, c) => n + Object.keys(c.finished).length, 0)

/**
 * { at, sessions, exportedAt } or null: when the reminder counts from (the last backup or the last
 * skip) and how many sessions were finished then, and, apart from that, when a backup was last
 * really exported (ISO times; exportedAt is missing until one was).
 */
export function getBaseline() {
  try {
    const b = JSON.parse(readItem(BASELINE_KEY))
    return b && typeof b.at === 'string' && Number.isFinite(b.sessions) ? b : null
  } catch {
    return null
  }
}

/** The reminder was skipped: count from now. The date of the last real backup stays. */
export function setBaseline(state, now = new Date()) {
  const exportedAt = getBaseline()?.exportedAt
  writeItem(BASELINE_KEY, JSON.stringify({ at: now.toISOString(), sessions: finishedSessionCount(state), ...(exportedAt && { exportedAt }) }))
}

/** A backup was exported: count from now, and remember the date. */
export function markExported(state, now = new Date()) {
  writeItem(BASELINE_KEY, JSON.stringify({ at: now.toISOString(), sessions: finishedSessionCount(state), exportedAt: now.toISOString() }))
}

/** Pure: whether a reminder is due, for the mode, interval, baseline, finished sessions and time. */
export function reminderDue({ mode, every, baseline, finished, now = new Date() }) {
  if (mode !== 'in-app' || finished === 0) return false
  if (finished <= (baseline?.sessions ?? 0)) return false // nothing new since the last backup
  if (every === 'session') return true
  if (!baseline) return true
  return now.getTime() - Date.parse(baseline.at) >= INTERVAL_DAYS[every] * DAY
}

/** The reminder is due now, with this device's settings. */
export const reminderDueNow = (state, now = new Date()) =>
  reminderDue({ mode: getReminderMode(), every: getReminderEvery(), baseline: getBaseline(), finished: finishedSessionCount(state), now })

// "Later": hidden until the app is opened again (kept in memory, so a reload brings it back)
let laterThisVisit = false
export const isLaterThisVisit = () => laterThisVisit
export const remindLater = () => void (laterThisVisit = true)
export const resetLater = () => void (laterThisVisit = false)
