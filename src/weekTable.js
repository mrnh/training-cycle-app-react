/*
 * One week of a cycle as a table: a column per session (training day), a row per exercise the week
 * plans (main lifts first, then accessory work), each cell the planned sets without weights.
 * Moved exercises (see moves.js) stay in the day they were planned, with where they went, and show
 * in the day they were moved to, with where they came from.
 */
import { exerciseName, groupList, movesOf } from './exercises'
import { moveDone } from './moves'
import { liftOf, mainLifts, mainPrescription, parseKey, programOf, sessionsOf } from './plan'

/** Planned sets without weights: "6×3", or the reps one by one when they differ: "5 / 5 / 5+". */
export const setsText = (p) => (p.perSet ? p.perSet.map((s) => `${s.r}${s.plus ? '+' : ''}`).join(' / ') : `${p.sets}×${p.reps}`)

/** "1.2" for the session key w1s2 */
const dayLabel = (key) => {
  const { week, session } = parseKey(key)
  return `${week}.${session}`
}

/**
 * { days: the week's sessions, rows: [{ id, name, cells }] } with one cell per day:
 * { text ('' when not planned), out: { to, done } when moved away, in: { from } when moved here }.
 */
export function weekTable(state, cycle, week) {
  const program = programOf(cycle)
  const days = program.weeks[week - 1]
  const rows = new Map()
  const row = (id) => {
    if (!rows.has(id)) rows.set(id, { id, name: exerciseName(state, id), cells: days.map(() => ({ parts: [], out: null, in: null })) })
    return rows.get(id)
  }
  // Main lifts first, then the accessory work of each session's group
  days.forEach((plan, d) => mainLifts(cycle, plan).forEach((p) => row(liftOf(cycle, p)).cells[d].parts.push(setsText(mainPrescription(cycle, p)))))
  days.forEach((plan, d) => groupList(state, program, plan.group).forEach((e) => row(e.id).cells[d].parts.push(setsText(e))))
  for (const m of movesOf(cycle)) {
    const from = days.findIndex((p) => p.key === m.from)
    const to = days.findIndex((p) => p.key === m.to)
    if (from >= 0) row(m.id).cells[from].out = { to: dayLabel(m.to), done: moveDone(cycle, m) }
    if (to >= 0) {
      const cell = row(m.id).cells[to]
      // An exercise not planned for this day shows the prescription of the session it belongs to
      const origin = sessionsOf(cycle).find((p) => p.key === m.from)
      const entry = origin && groupList(state, program, origin.group).find((e) => e.id === m.id)
      if (entry && !cell.parts.length) cell.parts.push(setsText(entry))
      cell.in = { from: dayLabel(m.from) }
    }
  }
  return { days, rows: [...rows.values()].map((r) => ({ ...r, cells: r.cells.map(({ parts, out, in: into }) => ({ text: parts.join(', '), out, in: into })) })) }
}
