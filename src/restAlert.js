/*
 * The rest-timer alert: a signal each time a set's rest is over (the moment to start the next set),
 * a longer one when the whole timer has run out. This file decides *when*; the sound and the
 * vibration are in restAlertOutput.js.
 */

// Longest step between two looks at the timer that still counts as running. A longer one means the
// app was in the background (nobody is waiting for that alert any more), and "+15s Rest" moves the
// timer by 15 s at once, which is no rest ending either.
const MAX_STEP = 3

/**
 * What to signal between two looks at a timer that has run `before` and `after` seconds, with a
 * rest interval of `rest` seconds for each of `sets` sets: 'set' when the rest of a set not the last
 * ended, 'end' when the last one ended (the whole timer), else null. Several ends in one step give
 * one signal, the last.
 */
export function restAlertBetween(before, after, rest, sets) {
  if (!(rest > 0) || !(sets > 0) || after <= before || after - before > MAX_STEP) return null
  const ended = (t) => Math.min(sets, Math.floor(t / rest))
  const from = ended(before)
  const to = ended(after)
  if (to === from) return null
  return to === sets ? 'end' : 'set'
}
