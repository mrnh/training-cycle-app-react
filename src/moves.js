/*
 * Accessory exercises moved to a later session: cycle.moves = [{ id, from, to }] with session keys.
 * `from` is the session the exercise belongs to in the plan, `to` where it is done now, so one
 * entry per exercise however often it is moved on. A session's exercise list is computed from
 * these (see draftSecondaries in session.js); nothing is copied.
 */
import { groupList, movedFrom, movesOf, sessionExtras } from './exercises'
import { isFinished, programOf, sessionsOf } from './plan'

/** The moves out of a session (the exercises it gave away). */
export const movedOut = (cycle, plan) => movesOf(cycle).filter((m) => m.from === plan.key)
/** The moves into a session (the exercises it took over). */
export const movedIn = (cycle, plan) => movesOf(cycle).filter((m) => m.to === plan.key)

/** Whether an accessory exercise is part of a session: its group, an added one, or moved in. */
const hasExercise = (state, cycle, plan, id) =>
  isMovable(state, cycle, plan, id) || sessionExtras(cycle, plan).some((e) => e.id === id)

/** Whether an exercise is one the plan gives the session: its group (unless moved out) or moved in. Added ones stay where they were added. */
const isMovable = (state, cycle, plan, id) =>
  (groupList(state, programOf(cycle), plan.group).some((e) => e.id === id) && !movedOut(cycle, plan).some((m) => m.id === id)) ||
  movedIn(cycle, plan).some((m) => m.id === id)

/** Whether anything was logged for an accessory exercise of a session: a set typed or ticked, or a comment. */
const hasLogged = (cycle, plan, id) => {
  const prefix = `${plan.key}:+${id}` // the key of an accessory's sets and comment, see setKey and secondaryKey in session.js
  const logged = Object.entries(cycle.logs).some(([k, log]) => k.startsWith(`${prefix}:`) && (log.done || log.w != null || log.r != null))
  return logged || !!cycle.notes[prefix]
}

/**
 * The sessions an accessory exercise of the open session can be moved to: later, unfinished ones
 * at most two sessions after the one it belongs to in the plan, and not one that has it already.
 */
export function moveTargets(state, cycle, plan, id) {
  if (plan.unplanned || cycle.active?.key !== plan.key) return []
  if (!isMovable(state, cycle, plan, id) || hasLogged(cycle, plan, id)) return []
  const plans = sessionsOf(cycle)
  const index = plans.findIndex((p) => p.key === plan.key)
  const origin = plans.findIndex((p) => p.key === (movedFrom(cycle, plan, id) ?? plan.key))
  return plans.filter((p, i) => i > index && i <= origin + 2 && !isFinished(cycle, p) && !hasExercise(state, cycle, p, id))
}

/** Move an exercise of a session to a later one, or on from where it was moved to (mutates the cycle). */
export function moveExercise(cycle, plan, id, toKey) {
  const moves = (cycle.moves ??= [])
  const own = moves.find((m) => m.id === id && m.to === plan.key)
  if (own) own.to = toKey
  else moves.push({ id, from: plan.key, to: toKey })
  // A set count changed without a value is no work done: the exercise starts afresh where it goes
  delete cycle.setCounts[`${plan.key}:+${id}`]
}

/** Put an exercise back in the session it belongs to (`from`), undoing its move (mutates the cycle). */
export function undoMove(cycle, id, from) {
  cycle.moves = movesOf(cycle).filter((m) => !(m.id === id && m.from === from))
}
