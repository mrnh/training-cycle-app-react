/*
 * Reading what was done: every finished session of an exercise, personal bests, the values behind
 * the progress chart, and how finished sets are written out and compared with the plan.
 */

import { t } from './i18n'
import { fmt, unit } from './format'
import { finishedSessions } from './plan'

/**
 * Finished sessions of an exercise across every cycle, oldest first. `kind` ('main' or
 * 'secondary') limits it to one kind; without it both count. Only ticked sets count as done work.
 */
export function exerciseHistory(state, exId, kind) {
  const out = []
  state.cycles.forEach((cycle, ci) => {
    for (const { plan, order, record: rec } of finishedSessions(cycle)) {
      for (const e of rec.entries) {
        if (e.exerciseId !== exId || (kind && e.kind !== kind)) continue
        const sets = e.sets.filter((x) => x.done)
        if (sets.length) out.push({ cycle: ci, order, planKey: plan.key, unplanned: plan.unplanned, kind: e.kind, week: plan.week, session: plan.session, date: rec.finishedAt, sets, note: e.note })
      }
    }
  })
  return out
}

/** Heaviest ticked weight of any rep count in an exercise's history; null if never done. */
export function heaviestWeight(state, exId) {
  const ws = exerciseHistory(state, exId).flatMap((h) => h.sets.map((s) => s.w ?? 0))
  return ws.length ? Math.max(...ws) : null
}

/**
 * The best value of each finished session for the progress chart, oldest first: the heaviest
 * weight, the most reps in one set, or the most volume (weight × reps) of one set. `rows` come
 * from exerciseHistory. Main-lift and accessory entries of the same session count together.
 */
export function progressSeries(rows, metric) {
  const value = { weight: (s) => s.w ?? 0, reps: (s) => s.r ?? 0, volume: (s) => (s.w ?? 0) * (s.r ?? 0) }[metric]
  const bySession = new Map()
  for (const h of rows) {
    const best = Math.max(...h.sets.map(value))
    const key = `${h.cycle}:${h.order}`
    const old = bySession.get(key)
    if (!old || best > old.value) bySession.set(key, { key, cycle: h.cycle, order: h.order, planKey: h.planKey, date: h.date ?? null, value: best, sets: h.sets })
  }
  return [...bySession.values()]
}

/**
 * Heaviest ticked set for exactly 1, 2, … `maxReps` reps, from exerciseHistory rows (oldest
 * first). Index 0 is 1RM: { w, date } with the date it was first lifted (null if unknown), or
 * null = never done for that many reps. w = 0 means done at bodyweight.
 */
export function bestByReps(history, maxReps = 5) {
  const best = Array(maxReps).fill(null)
  for (const h of history) {
    for (const s of h.sets) {
      if (!(s.r >= 1 && s.r <= maxReps)) continue
      const w = s.w ?? 0
      // Strictly heavier only, so a repeat of the same weight keeps the first date
      if (best[s.r - 1] == null || w > best[s.r - 1].w) best[s.r - 1] = { w, date: h.date ?? null }
    }
  }
  return best
}

/** "1 rep", "10 reps": singular only for exactly one (a range like "8-10" or "3×1" is plural). */
const repsLabel = (value) => t('format.reps', { value, count: value === '1' || value === 1 ? 1 : 2 })

/**
 * One set as reps@weight: 8 reps at 15 kg -> "8@15kg" ("8@15" with `withUnit` false, for the
 * narrow spot under a set toggle). Without external weight (0 or empty) it's just the reps: "10 reps".
 */
export const setText = (s, withUnit = true) =>
  s.w ? `${s.r ?? '–'} @ ${fmt(s.w)}${withUnit ? ` ${unit()}` : ''}` : repsLabel(s.r ?? '–')
/**
 * Compact summary of done sets for "Last time". Consecutive sets with the same weight form a
 * group (order is kept, so 40, 45, 40 kg are three groups). A group with equal reps is "3×10",
 * otherwise "10-9-7"; a single set is just "10". Each group gets "@ 40 kg"; when no set used
 * external weight it ends in "reps" instead.
 *   10,10,10 (0 kg)          -> "3×10 reps"
 *   10,9,7 (0 kg)            -> "10-9-7 reps"
 *   10,10 @40, 10,7 @45      -> "2×10 @ 40 kg, 10-7 @ 45 kg"
 *   10,10 @0, 8 @10          -> "2×10 @ 0 kg, 8 @ 10 kg"
 */
export function setsSummary(sets) {
  if (!sets.length) return ''
  const groups = []
  for (const s of sets) {
    const w = s.w ?? 0
    const g = groups.at(-1)
    if (g && g.w === w) g.reps.push(s.r)
    else groups.push({ w, reps: [s.r] })
  }
  const repsText = (reps) => {
    const r = reps.map((x) => x ?? '–')
    if (r.length === 1) return `${r[0]}`
    return r.every((x) => x === r[0]) ? `${r.length}×${r[0]}` : r.join('-')
  }
  const bodyweightOnly = groups.length === 1 && groups[0].w === 0
  if (bodyweightOnly) return repsLabel(repsText(groups[0].reps))
  return groups.map((g) => `${repsText(g.reps)} @ ${fmt(g.w)} ${unit()}`).join(', ')
}

/** Runs of neighbouring sets with the same reps, weight and done state: [{ set, count }]. */
export function groupSets(sets) {
  const groups = []
  for (const x of sets) {
    const g = groups.at(-1)
    if (g && g.set.r === x.r && (g.set.w ?? 0) === (x.w ?? 0) && !!g.set.done === !!x.done) g.count++
    else groups.push({ set: x, count: 1 })
  }
  return groups
}

/**
 * Every finished workout across all cycles, newest first: { cycle (index), plan, record }.
 * Ordered by cycle and position in the plan, which also works for records without a date.
 */
export function finishedWorkouts(state) {
  const out = []
  state.cycles.forEach((cycle, ci) => {
    for (const { plan, record } of finishedSessions(cycle)) out.push({ cycle: ci, plan, record })
  })
  return out.reverse()
}

/**
 * Whether a set reached its plan ({ w, r }): at least the planned reps and at least the planned
 * weight. More is fine (e.g. 87.5 kg where 85.6 was planned, because of the plates at hand).
 */
export const meetsPlan = (set, plan) => (set.r ?? 0) >= (plan.r ?? 0) && (set.w ?? 0) >= (plan.w ?? 0)

/**
 * Whether a finished exercise entry was done as prescribed (the History checks): every logged set
 * ticked and at least the planned number of sets. Main lifts must also meet the planned reps and
 * weight in every set (more is fine); for accessory work, ticking all sets is enough.
 */
export function entryAsPrescribed(e) {
  const p = e.prescription
  if (!e.sets.length || !e.sets.every((s) => s.done)) return false
  if (!p) return true
  if (e.sets.length < p.sets) return false
  if (e.kind !== 'main') return true
  return e.sets.every((s, i) => meetsPlan(s, p.perSet ? { w: (p.perSet[i] ?? p.perSet.at(-1)).w, r: (p.perSet[i] ?? p.perSet.at(-1)).r } : { w: p.weight, r: p.reps }))
}

/** Whether a finished exercise entry was completed: every logged set ticked and at least the planned number of sets (weights aside). */
export const entryCompleted = (e) => e.sets.length > 0 && e.sets.every((s) => s.done) && e.sets.length >= (e.prescription?.sets ?? 0)

/** No set of a finished exercise entry was ticked at all: no work done. */
export const entryNotDone = (e) => !e.sets.some((s) => s.done)
