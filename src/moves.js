/*
 * Accessory exercises moved to a later session: cycle.moves = [{ id, from, to }] with session keys.
 * `from` is the session the exercise belongs to in the plan, `to` where it is done now, so one
 * entry per exercise however often it is moved on. A session's exercise list is computed from
 * these (see draftSecondaries in session.js); nothing is copied.
 */
import { DEFAULT_REST, groupList, movedFrom, movesOf, sessionExtras } from './exercises'
import { entryNotDone } from './history'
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

/** The later unfinished sessions an exercise can go to: at most two after `originKey`, the session it belongs to in the plan, and none that has it already. */
function targetsAfter(state, cycle, plan, id, originKey) {
  const plans = sessionsOf(cycle)
  const index = plans.findIndex((p) => p.key === plan.key)
  const origin = plans.findIndex((p) => p.key === originKey)
  return plans.filter((p, i) => i > index && i <= origin + 2 && !isFinished(cycle, p) && !hasExercise(state, cycle, p, id))
}

/**
 * The sessions an accessory exercise of the open session can be moved to: later, unfinished ones
 * at most two sessions after the one it belongs to in the plan, and not one that has it already.
 */
export function moveTargets(state, cycle, plan, id) {
  if (plan.unplanned || cycle.active?.key !== plan.key) return []
  if (!isMovable(state, cycle, plan, id) || hasLogged(cycle, plan, id)) return []
  return targetsAfter(state, cycle, plan, id, movedFrom(cycle, plan, id) ?? plan.key)
}

/** Move an exercise of a session to a later one, or on from where it was moved to (mutates the cycle). */
export function moveExercise(cycle, plan, id, toKey) {
  const moves = (cycle.moves ??= [])
  const own = moves.find((m) => m.id === id && m.to === plan.key)
  if (own) {
    own.to = toKey
    // The session it belongs to, if finished, points at where it is now
    const away = cycle.finished[own.from]?.movedOut?.find((m) => m.exerciseId === id)
    if (away) away.to = toKey
  } else moves.push({ id, from: plan.key, to: toKey })
  // A set count changed without a value is no work done: the exercise starts afresh where it goes
  delete cycle.setCounts[`${plan.key}:+${id}`]
}

/** Put an exercise back in the session it belongs to (`from`), undoing its move (mutates the cycle). */
export function undoMove(cycle, id, from) {
  cycle.moves = movesOf(cycle).filter((m) => !(m.id === id && m.from === from))
}

/**
 * The sessions an exercise of a finished session's record can be moved to when it was not done:
 * an accessory from the plan (not an added one), with no set ticked and no comment.
 */
export function recordMoveTargets(state, cycle, plan, entry) {
  if (plan.unplanned || entry.kind !== 'secondary' || entry.added || entry.note || !entryNotDone(entry)) return []
  return targetsAfter(state, cycle, plan, entry.exerciseId, entry.movedFrom ?? plan.key)
}

/** Take an exercise not done out of a finished session's record and move it to a later session (mutates the cycle). */
export function moveFromRecord(cycle, plan, exerciseId, toKey) {
  const record = cycle.finished[plan.key]
  const entry = record.entries.find((e) => e.kind === 'secondary' && e.exerciseId === exerciseId)
  record.entries = record.entries.filter((e) => e !== entry)
  const movedOn = movesOf(cycle).some((m) => m.id === exerciseId && m.to === plan.key)
  moveExercise(cycle, plan, exerciseId, toKey)
  if (!movedOn) {
    const away = { exerciseId, name: entry.name, to: toKey, ...(entry.prescription && { prescription: entry.prescription }) }
    record.movedOut = [...(record.movedOut ?? []), away]
  }
}

/** Whether a move out of a finished session can be undone: the later session has not been finished or touched. */
export function canUndoRecordMove(cycle, plan, id) {
  const move = movesOf(cycle).find((m) => m.id === id && m.from === plan.key)
  const away = cycle.finished[plan.key]?.movedOut?.find((m) => m.exerciseId === id)
  const target = move && sessionsOf(cycle).find((p) => p.key === move.to)
  return !!away?.prescription && !!target && !isFinished(cycle, target) && !hasLogged(cycle, target, id)
}

/** Put an exercise moved out of a finished session back into its record, not done (mutates the cycle). */
export function undoRecordMove(cycle, plan, id) {
  const record = cycle.finished[plan.key]
  const away = record.movedOut.find((m) => m.exerciseId === id)
  record.movedOut = record.movedOut.filter((m) => m !== away)
  if (!record.movedOut.length) delete record.movedOut
  record.entries.push({ kind: 'secondary', exerciseId: id, name: away.name, prescription: away.prescription, sets: [], rest: DEFAULT_REST })
  undoMove(cycle, id, plan.key)
}

/** Whether a moved exercise was done in the session it was moved to: finished there with a set ticked. */
export function moveDone(cycle, move) {
  const entry = cycle.finished[move.to]?.entries.find((e) => e.exerciseId === move.id && e.movedFrom === move.from)
  return !!entry && !entryNotDone(entry)
}

/** The moves of an exercise out of a session whose work in the later session would stay: done there, or logged in its open draft. */
const keptMoves = (cycle, plan) =>
  movedOut(cycle, plan).filter((m) => {
    const entry = cycle.finished[m.to]?.entries.find((e) => e.exerciseId === m.id && e.movedFrom === plan.key)
    const target = sessionsOf(cycle).find((p) => p.key === m.to)
    return (!!entry && !entryNotDone(entry)) || (!!target && hasLogged(cycle, target, m.id))
  })

/** How many exercises moved out of a finished session were already done in a later one: those stay there when it is deleted. */
export const deleteImpact = (cycle, plan) => keptMoves(cycle, plan).length

/**
 * Delete the record of a finished session (mutates the cycle), so it is not done again. Moves out of it
 * are undone, unless the exercise was done in the later session. Exercises moved into it go back to the
 * session they came from (into its record, not done, when that is finished).
 */
export function deleteRecord(cycle, plan) {
  const kept = keptMoves(cycle, plan)
  for (const m of movedOut(cycle, plan).filter((x) => !kept.includes(x))) {
    const target = cycle.finished[m.to]
    if (target) target.entries = target.entries.filter((e) => !(e.exerciseId === m.id && e.movedFrom === plan.key))
    undoMove(cycle, m.id, plan.key)
  }
  const into = movedIn(cycle, plan)
  delete cycle.finished[plan.key]
  for (const m of into) {
    const origin = sessionsOf(cycle).find((p) => p.key === m.from)
    if (!origin || !isFinished(cycle, origin)) undoMove(cycle, m.id, m.from)
    else if (canUndoRecordMove(cycle, origin, m.id)) undoRecordMove(cycle, origin, m.id)
    // else (an old record without its prescription): the exercise is planned in this session again, as moved in
  }
}
