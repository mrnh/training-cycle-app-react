/*
 * Exercises and accessory work: the catalog, the rest timer's limits, the groups of exercises each
 * program adds to its sessions, and the exercises added during a workout.
 */

import { t } from './i18n'
import { fmt, unit } from './format'
import { programOf, sessionsOf } from './plan'

// Every exercise lives in the catalog; the main lifts of a cycle are ordinary entries.
export const DEFAULT_CATALOG = [
  { id: 'squat', name: 'Squat' },
  { id: 'bench', name: 'Bench Press' },
  { id: 'deadlift', name: 'Deadlift' },
  { id: 'back-extensions', name: 'Back Extensions' },
  { id: 'bulgarian-split-squat', name: 'Bulgarian Split Squat' },
  { id: 'dips', name: 'Dips' },
  { id: 'nordic-curls', name: 'Nordic Curls' },
  { id: 'overhead-press', name: 'Overhead Press' },
  { id: 'pullups', name: 'Pullups' },
  { id: 'reverse-nordic-curls', name: 'Reverse Nordic Curls' },
  { id: 'seal-rows', name: 'Seal Rows' },
  { id: 'tuck-ups', name: 'Tuck-Ups' },
  { id: 'v-ups', name: 'V-Ups' },
]

/** An exercise marked "bodyweight only" in the catalog: no weight is shown, asked for or charted. */
export const isBodyweight = (state, id) => !!state.catalog.find((e) => e.id === id)?.bodyweight

export const exerciseName = (state, id) => state.catalog.find((e) => e.id === id)?.name ?? t('common.deletedExercise')

// Rest timer: each exercise card has its own interval (seconds), stored per session card in
// cycle.rest. One timer runs at a time (cycle.timer = { card, startedAt }); it runs for
// interval × number of sets.
export const DEFAULT_REST = 120
export const REST_MIN = 15
export const REST_MAX = 600
export const REST_STEP = 15
// Most sets an accessory exercise can have (prescription, sets dialog, stored records)
export const MAX_SETS = 12
export const restOf = (cycle, card, fallback = DEFAULT_REST) => cycle.rest?.[card] ?? fallback

// Secondary exercises: each group entry carries its prescription (fixed for the cycle) and the
// rest interval the timer starts with. Weight 0 = bodyweight.
export const DEFAULT_PRESCRIPTION = { sets: 3, reps: 10, weight: 0, rest: DEFAULT_REST }
// Accessory work is kept per program: state.groups[programId][group] = ordered [{ id, sets, reps, weight, rest }]
export const groupList = (state, program, group) => state.groups[program.id]?.[group] ?? []
/** The list of a group in a draft copy of the state, created when missing (mutates). */
export function groupDraft(draft, program, group) {
  draft.groups[program.id] ??= {}
  return (draft.groups[program.id][group] ??= [])
}
export const groupEntry = (state, cycle, group, id) => groupList(state, programOf(cycle), group).find((e) => e.id === id) ?? null
// Exercises added during a workout, for that session only: cycle.extras[sessionKey] =
// [{ id, sets, reps, weight, rest }] like a group entry. Removable until the session is finished.
export const sessionExtras = (cycle, plan) => cycle.extras?.[plan.key] ?? []
export const isExtra = (cycle, plan, id) => sessionExtras(cycle, plan).some((e) => e.id === id)
/** The prescription of an accessory exercise in a session: its group entry, else the one added there. */
export const sessionEntry = (state, cycle, plan, id) => {
  const own = groupEntry(state, cycle, plan.group, id) ?? sessionExtras(cycle, plan).find((e) => e.id === id)
  if (own) return own
  // Moved here from an earlier session: the prescription of the group it came from
  const from = movedFrom(cycle, plan, id)
  const origin = from && sessionsOf(cycle).find((p) => p.key === from)
  return (origin && groupEntry(state, cycle, origin.group, id)) ?? null
}
// Accessories moved to a later session: cycle.moves = [{ id, from, to }], `from` the session
// they belong to in the plan, `to` where they are done now (see moves.js). Older cycles have none.
export const movesOf = (cycle) => cycle.moves ?? []
/** The session key an exercise was moved here from, else null. */
export const movedFrom = (cycle, plan, id) => movesOf(cycle).find((m) => m.id === id && m.to === plan.key)?.from ?? null
/** "3×10 @ 30 kg"; "3×10" for a bodyweight exercise */
export function prescriptionText(p, bodyweight = false) {
  if (bodyweight) return p.perSet ? p.perSet.map((s) => `${s.r}${s.plus ? '+' : ''}`).join(' / ') : `${p.sets}×${p.reps}`
  // Sets that differ: "5 / 5 / 5+ @ 82 / 95 / 107 kg"
  if (p.perSet) return `${p.perSet.map((s) => `${s.r}${s.plus ? '+' : ''}`).join(' / ')} @ ${p.perSet.map((s) => fmt(s.w)).join(' / ')} ${unit()}`
  return `${p.sets}×${p.reps} @ ${fmt(p.weight)} ${unit()}`
}
