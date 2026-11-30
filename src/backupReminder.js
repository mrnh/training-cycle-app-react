import { readChoice, writeItem } from './deviceStorage'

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
