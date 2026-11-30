import { beforeEach, describe, expect, it } from 'vitest'
import { PUSH_AVAILABLE, REMINDER_EVERY, REMINDER_MODES, getReminderEvery, getReminderMode, setReminderEvery, setReminderMode } from '../src/backupReminder'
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
