/*
 * Working through a session: the open draft (sets ticked, notes), starting, finishing and
 * cancelling it, and ending a cycle early.
 *
 * Two levels of storage:
 * - Draft: an open session lives in cycle.logs / notes / setCounts. Every tap is saved to the
 *   device straight away, so nothing is lost if the app crashes mid-workout.
 * - Finished: "Finish" turns the draft into a permanent record in cycle.finished[sessionKey]
 *   (see buildRecord) and clears the draft. Later group or name changes don't touch it.
 */

import { MAX_SETS, exerciseName, groupEntry, groupList, isExtra, movedFrom, restOf, sessionEntry, sessionExtras } from './exercises'
import { movedIn, movedOut } from './moves'
import { isoDay } from './format'
import { isFinished, isUnplannedKey, liftOf, mainLifts, mainPrescription, plannedSets, programOf, sessionsOf, unplannedPlan } from './plan'

export const setKey = (sKey, exId, i) => `${sKey}:${exId}:${i}`
// Secondary entries get their own key ("+id"), so a main lift can also be a secondary
// exercise in the same session without their sets mixing.
export const secondaryKey = (exId) => `+${exId}`

/** Number of sets of a main lift in a session: the program's, unless changed in the sets dialog. */
export const mainSetCount = (cycle, plan, p) => cycle.setCounts[`${plan.key}:${liftOf(cycle, p)}`] ?? p.sets

/** Main-lift sets ticked / total in a draft. */
export function sessionProgress(cycle, plan) {
  let done = 0
  let total = 0
  for (const p of mainLifts(cycle, plan)) {
    for (let i = 0; i < mainSetCount(cycle, plan, p); i++) {
      total++
      if (cycle.logs[setKey(plan.key, liftOf(cycle, p), i)]?.done) done++
    }
  }
  return { done, total, complete: done === total }
}

export const nextSession = (cycle) => sessionsOf(cycle).find((p) => !isFinished(cycle, p)) ?? null

/**
 * One session is open at a time (cycle.active = { key, startedAt }). Only an open session can
 * be logged; the others are previews. Any unfinished session can be started, in any order;
 * starting one finishes the open session as it is.
 */
export const activeSession = (cycle) =>
  !cycle.active ? null : isUnplannedKey(cycle.active.key) ? unplannedPlan(cycle.active.key) : sessionsOf(cycle).find((p) => p.key === cycle.active.key)

/** Sessions before this one that are neither finished nor the open one, i.e. skipped so far. */
export const unfinishedBefore = (cycle, plan) =>
  sessionsOf(cycle).slice(0, sessionsOf(cycle).findIndex((p) => p.key === plan.key)).filter((p) => !isFinished(cycle, p) && p.key !== cycle.active?.key)

/** Start a session (mutates). An open session is finished as it is first. */
export function startSession(state, cycle, plan, now = new Date()) {
  const open = activeSession(cycle)
  if (open && open.key !== plan.key) finishSession(state, cycle, open, isoDay(now))
  cycle.active = { key: plan.key, startedAt: now.toISOString() }
}

/** Catalog ids of the secondary exercises in a draft: its group, the ones added, plus any already logged. */
export function draftSecondaries(state, cycle, plan) {
  const away = movedOut(cycle, plan).map((m) => m.id)
  const ids = groupList(state, programOf(cycle), plan.group).map((e) => e.id).filter((id) => !away.includes(id))
  for (const m of movedIn(cycle, plan)) if (!ids.includes(m.id)) ids.push(m.id)
  for (const e of sessionExtras(cycle, plan)) if (!ids.includes(e.id)) ids.push(e.id)
  for (const obj of [cycle.logs, cycle.setCounts, cycle.notes]) {
    for (const k of Object.keys(obj)) {
      const [sk, entry] = k.split(':')
      if (sk === plan.key && entry?.startsWith('+') && !ids.includes(entry.slice(1))) ids.push(entry.slice(1))
    }
  }
  return ids
}

/**
 * The accessory exercises of a session in the order of its group, the ones moved away kept in
 * their place (they stay where they were planned, greyed out): [{ id, away }], then the added ones.
 */
export function draftSlots(state, cycle, plan) {
  const ids = draftSecondaries(state, cycle, plan)
  const away = movedOut(cycle, plan).map((m) => m.id)
  const groupIds = groupList(state, programOf(cycle), plan.group).map((e) => e.id)
  const inGroup = groupIds.filter((id) => ids.includes(id) || away.includes(id))
  return [...inGroup, ...ids.filter((id) => !groupIds.includes(id))].map((id) => ({ id, away: away.includes(id) }))
}

/** The permanent record of a session, built from its draft. */
export function buildRecord(state, cycle, plan, finishedAt) {
  // Main lifts: every set is kept (ticked or not); an untouched set stands for the prescription
  const main = mainLifts(cycle, plan).map((p) => {
    const id = liftOf(cycle, p)
    const planned = plannedSets(cycle, p)
    const sets = Array.from({ length: mainSetCount(cycle, plan, p) }, (_, i) => {
      const log = cycle.logs[setKey(plan.key, id, i)]
      const target = planned[i] ?? planned.at(-1)
      return { w: log?.w ?? target.w, r: log?.r ?? target.r, done: !!log?.done }
    })
    return {
      kind: 'main',
      exerciseId: id,
      name: exerciseName(state, id),
      pct: p.pct,
      retest: p.retest,
      // The re-test's 1RM for the next cycle, fixed when the session is finished: correcting the
      // workout later doesn't change it
      ...(p.retest && { result: sets[0]?.done ? sets[0].w : null }),
      prescription: mainPrescription(cycle, p),
      sets,
      rest: restOf(cycle, `${plan.key}:${id}`),
      note: cycle.notes[`${plan.key}:${id}`] || undefined,
    }
  })
  const secondary = draftSecondaries(state, cycle, plan).map((id) => {
    const entry = secondaryKey(id)
    const sets = []
    for (let i = 0; i < MAX_SETS; i++) {
      const log = cycle.logs[setKey(plan.key, entry, i)]
      if (log && (log.done || log.w != null || log.r != null)) sets.push({ w: log.w ?? null, r: log.r ?? null, done: !!log.done })
    }
    const pres = sessionEntry(state, cycle, plan, id)
    return {
      kind: 'secondary',
      exerciseId: id,
      name: exerciseName(state, id),
      ...(isExtra(cycle, plan, id) && { added: true }), // added during the workout, not from the group
      ...(movedFrom(cycle, plan, id) && { movedFrom: movedFrom(cycle, plan, id) }), // moved here from an earlier session
      prescription: pres ? { sets: pres.sets, reps: pres.reps, weight: pres.weight } : undefined,
      sets,
      rest: restOf(cycle, `${plan.key}:${entry}`, pres?.rest),
      note: cycle.notes[`${plan.key}:${entry}`] || undefined }
  })
  const out = movedOut(cycle, plan).map((m) => {
    const pres = groupEntry(state, cycle, plan.group, m.id) // what was planned here, for the finished session to show
    return { exerciseId: m.id, name: exerciseName(state, m.id), to: m.to, ...(pres && { prescription: { sets: pres.sets, reps: pres.reps, weight: pres.weight } }) }
  })
  return { finishedAt, group: plan.group, note: cycle.notes[plan.key] || undefined, ...(out.length && { movedOut: out }), entries: [...main, ...secondary] }
}

/** Deletes everything kept for a session's draft and closes it (mutates the cycle). */
function clearDraft(cycle, plan) {
  const own = (k) => k === plan.key || k.startsWith(`${plan.key}:`)
  for (const obj of [cycle.logs, cycle.notes, cycle.setCounts, cycle.rest ?? {}]) {
    for (const k of Object.keys(obj)) if (own(k)) delete obj[k]
  }
  if (cycle.extras) delete cycle.extras[plan.key]
  if (cycle.active?.key === plan.key) cycle.active = null
  if (cycle.timer && own(cycle.timer.card)) cycle.timer = null
}

/** Move a session from draft to finished (mutates the cycle). */
export function finishSession(state, cycle, plan, finishedAt) {
  cycle.finished[plan.key] = buildRecord(state, cycle, plan, finishedAt)
  clearDraft(cycle, plan)
}

/** End the cycle here (mutates): an open session is finished as it is, nothing else is lost. */
export function abortCycle(state, cycle, now = new Date()) {
  const open = activeSession(cycle)
  if (open) finishSession(state, cycle, open, isoDay(now))
  cycle.timer = null
  cycle.abortedAt = isoDay(now)
}

/**
 * Cancel the open session: its draft is thrown away and no record is made, and so are the moves
 * out of it (mutates the cycle). Exercises moved into it stay.
 */
export function cancelSession(cycle, plan) {
  clearDraft(cycle, plan)
  if (cycle.moves) cycle.moves = cycle.moves.filter((m) => m.from !== plan.key)
}

/** Remove an exercise added during the open session, with everything logged for it (mutates). */
export function removeExtra(cycle, plan, id) {
  cycle.extras[plan.key] = sessionExtras(cycle, plan).filter((e) => e.id !== id)
  const prefix = `${plan.key}:${secondaryKey(id)}`
  for (const obj of [cycle.logs, cycle.notes, cycle.setCounts, cycle.rest ?? {}]) {
    for (const k of Object.keys(obj)) if (k === prefix || k.startsWith(`${prefix}:`)) delete obj[k]
  }
  if (cycle.timer?.card === prefix) cycle.timer = null
}

/** Main-lift sets not ticked, per lift, for the Finish dialog. */
export function untickedSets(cycle, plan) {
  return mainLifts(cycle, plan)
    .map((p) => {
      const id = liftOf(cycle, p)
      const total = mainSetCount(cycle, plan, p)
      const done = Array.from({ length: total }, (_, i) => cycle.logs[setKey(plan.key, id, i)]?.done).filter(Boolean).length
      return { id, missing: total - done, total }
    })
    .filter((x) => x.missing > 0)
}
