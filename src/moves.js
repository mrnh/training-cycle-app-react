/*
 * Accessory exercises moved to a later session: cycle.moves = [{ id, from, to }] with session keys.
 * `from` is the session the exercise belongs to in the plan, `to` where it is done now, so one
 * entry per exercise however often it is moved on. A session's exercise list is computed from
 * these (see draftSecondaries in session.js); nothing is copied.
 */
import { movesOf } from './exercises'

/** The moves out of a session (the exercises it gave away). */
export const movedOut = (cycle, plan) => movesOf(cycle).filter((m) => m.from === plan.key)
/** The moves into a session (the exercises it took over). */
export const movedIn = (cycle, plan) => movesOf(cycle).filter((m) => m.to === plan.key)
