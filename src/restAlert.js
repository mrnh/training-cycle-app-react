/*
 * The rest-timer alert: a tick on each of the last three seconds of a set's rest (3, 2, 1), a signal
 * when it is over (the moment to start the next set), and another when the whole timer has run out
 * (which has no countdown before it). This file decides *when*; the sound and the
 * vibration are in restAlertOutput.js.
 */

// Longest step between two looks at the timer that still counts as running. A longer one means the
// app was in the background (nobody is waiting for that alert any more), and "+15s Rest" moves the
// timer by 15 s at once, which is no rest ending either.
const MAX_STEP = 3
// Seconds counted down before a set's rest ends
const COUNTDOWN = 3

/**
 * What to signal between two looks at a timer that has run `before` and `after` seconds, with a
 * rest interval of `rest` seconds for each of `sets` sets: 'set' when the rest of a set not the last
 * ended, 'end' when the last one ended (the whole timer), 'tick' when one of the last 3 seconds before
 * the end of such a rest passed (not before the last), else null. Several in one step give one signal,
 * the most important: an end before a tick.
 */
export function restAlertBetween(before, after, rest, sets) {
  if (!(rest > 0) || !(sets > 0) || after <= before || after - before > MAX_STEP) return null
  const ended = (t) => Math.min(sets, Math.floor(t / rest))
  const from = ended(before)
  const to = ended(after)
  if (to !== from) return to === sets ? 'end' : 'set'
  for (let k = 1; k < sets; k++) {
    for (let left = 1; left <= COUNTDOWN; left++) {
      const moment = k * rest - left
      if (before < moment && moment <= after) return 'tick'
    }
  }
  return null
}
