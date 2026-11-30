import { beforeEach, describe, expect, it } from 'vitest'
import {
  PUSH_AVAILABLE, REMINDER_EVERY, REMINDER_MODES, finishedSessionCount, getBaseline, getReminderEvery, getReminderMode, reminderDue, reminderDueNow,
  markExported, remindLater, resetLater, isLaterThisVisit, setBaseline, setReminderEvery, setReminderMode,
} from '../src/backupReminder'
import { readItem, writeItem } from '../src/deviceStorage'

// A stand-in for the browser's localStorage
const storage = new Map()
globalThis.localStorage = {
  getItem: (k) => (storage.has(k) ? storage.get(k) : null),
  setItem: (k, v) => void storage.set(k, String(v)),
  removeItem: (k) => void storage.delete(k),
}

beforeEach(() => storage.clear())

describe('backup reminder setting', () => {
  it('is off, weekly by default', () => {
    expect(getReminderMode()).toBe('off')
    expect(getReminderEvery()).toBe('weekly')
  })
  it('lists the three kinds and the four intervals', () => {
    expect(REMINDER_MODES).toEqual(['off', 'in-app', 'push'])
    expect(REMINDER_EVERY).toEqual(['daily', 'session', 'weekly', 'monthly'])
  })
  it('remembers the in-app reminder and its interval', () => {
    setReminderMode('in-app')
    setReminderEvery('monthly')
    expect(getReminderMode()).toBe('in-app')
    expect(getReminderEvery()).toBe('monthly')
  })
  it('stores nothing for off, which is the default', () => {
    setReminderMode('in-app')
    setReminderMode('off')
    expect(readItem('backup-reminder')).toBeNull()
    expect(getReminderMode()).toBe('off')
  })
  it('cannot pick push while there is no server for it', () => {
    expect(PUSH_AVAILABLE).toBe(false)
    setReminderMode('push')
    expect(getReminderMode()).toBe('off')
    // even a stored push (from a later version) reads as off
    writeItem('backup-reminder', 'push')
    expect(getReminderMode()).toBe('off')
  })
  it('ignores unknown stored values', () => {
    writeItem('backup-reminder', 'carrier-pigeon')
    writeItem('backup-reminder-every', 'hourly')
    expect(getReminderMode()).toBe('off')
    expect(getReminderEvery()).toBe('weekly')
  })
})

const DAY = 24 * 60 * 60 * 1000
const at = (daysAgo, now) => new Date(now.getTime() - daysAgo * DAY).toISOString()
const NOW = new Date('2026-11-30T12:00:00Z')
const state = (finished) => ({ cycles: [{ finished: Object.fromEntries(Array.from({ length: finished }, (_, i) => [`w1s${i + 1}`, {}])) }] })

describe('when the in-app reminder is due', () => {
  const due = (over) => reminderDue({ mode: 'in-app', every: 'weekly', baseline: null, finished: 3, now: NOW, ...over })

  it('is never due when it is off or push, or nothing is finished yet', () => {
    expect(due({ mode: 'off' })).toBe(false)
    expect(due({ mode: 'push' })).toBe(false)
    expect(due({ finished: 0 })).toBe(false)
  })
  it('is due at once when no backup was ever made but there is work to lose', () => {
    for (const every of ['daily', 'session', 'weekly', 'monthly']) expect(due({ every })).toBe(true)
  })
  it('waits for the interval since the last backup', () => {
    expect(due({ every: 'daily', baseline: { at: at(0.5, NOW), sessions: 1 } })).toBe(false)
    expect(due({ every: 'daily', baseline: { at: at(1, NOW), sessions: 1 } })).toBe(true)
    expect(due({ every: 'weekly', baseline: { at: at(6, NOW), sessions: 1 } })).toBe(false)
    expect(due({ every: 'weekly', baseline: { at: at(7, NOW), sessions: 1 } })).toBe(true)
    expect(due({ every: 'monthly', baseline: { at: at(29, NOW), sessions: 1 } })).toBe(false)
    expect(due({ every: 'monthly', baseline: { at: at(30, NOW), sessions: 1 } })).toBe(true)
  })
  it('stays quiet when nothing new was finished since the last backup', () => {
    expect(due({ every: 'daily', baseline: { at: at(40, NOW), sessions: 3 }, finished: 3 })).toBe(false)
    expect(due({ every: 'session', baseline: { at: at(40, NOW), sessions: 3 }, finished: 3 })).toBe(false)
  })
  it('after every session: due as soon as one more session is finished', () => {
    expect(due({ every: 'session', baseline: { at: at(0, NOW), sessions: 3 }, finished: 4 })).toBe(true)
  })
})

describe('baseline and snoozing on this device', () => {
  beforeEach(() => resetLater())

  it('counts finished sessions across cycles', () => {
    expect(finishedSessionCount({ cycles: [{ finished: { a: 1, b: 1 } }, { finished: { c: 1 } }] })).toBe(3)
  })
  it('remembers when a backup was made and how many sessions were finished then', () => {
    expect(getBaseline()).toBeNull()
    markExported(state(4), NOW)
    expect(getBaseline()).toEqual({ at: NOW.toISOString(), sessions: 4, exportedAt: NOW.toISOString() })
  })
  it('keeps the date of the last export when the reminder is skipped later', () => {
    markExported(state(4), NOW)
    const later = new Date(NOW.getTime() + 10 * DAY)
    setBaseline(state(6), later)
    expect(getBaseline()).toEqual({ at: later.toISOString(), sessions: 6, exportedAt: NOW.toISOString() })
  })
  it('has no export date when the reminder was only ever skipped', () => {
    setBaseline(state(3), NOW)
    expect(getBaseline().exportedAt).toBeUndefined()
  })
  it('is due with this device\'s settings, and a backup silences it', () => {
    setReminderMode('in-app')
    setReminderEvery('daily')
    expect(reminderDueNow(state(2), NOW)).toBe(true)
    setBaseline(state(2), NOW)
    expect(reminderDueNow(state(2), new Date(NOW.getTime() + 2 * DAY))).toBe(false) // no new session
    expect(reminderDueNow(state(3), new Date(NOW.getTime() + 2 * DAY))).toBe(true)
  })
  it('ignores a corrupt baseline', () => {
    writeItem('backup-baseline', '{not json')
    expect(getBaseline()).toBeNull()
    writeItem('backup-baseline', JSON.stringify({ at: 5, sessions: 'x' }))
    expect(getBaseline()).toBeNull()
  })
  it('"Later" holds the reminder back until the app is opened again', () => {
    expect(isLaterThisVisit()).toBe(false)
    remindLater()
    expect(isLaterThisVisit()).toBe(true)
    resetLater()
    expect(isLaterThisVisit()).toBe(false)
  })
})
