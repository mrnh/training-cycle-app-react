/*
 * One week of a cycle as a table: a column per session (training day), a row per exercise the week
 * plans (main lifts first, then accessory work), each cell the planned sets without weights.
 */
import { exerciseName, groupList } from './exercises'
import { liftOf, mainLifts, mainPrescription, programOf } from './plan'

/** Planned sets without weights: "6×3", or the reps one by one when they differ: "5 / 5 / 5+". */
export const setsText = (p) => (p.perSet ? p.perSet.map((s) => `${s.r}${s.plus ? '+' : ''}`).join(' / ') : `${p.sets}×${p.reps}`)

/** { days: the week's sessions, rows: [{ id, name, cells }] } with one cell (text, '' when not planned) per day. */
export function weekTable(state, cycle, week) {
  const program = programOf(cycle)
  const days = program.weeks[week - 1]
  const rows = new Map()
  const add = (id, day, text) => {
    if (!rows.has(id)) rows.set(id, { id, name: exerciseName(state, id), cells: days.map(() => []) })
    rows.get(id).cells[day].push(text)
  }
  // Main lifts first, then the accessory work of each session's group
  days.forEach((plan, d) => mainLifts(cycle, plan).forEach((p) => add(liftOf(cycle, p), d, setsText(mainPrescription(cycle, p)))))
  days.forEach((plan, d) => groupList(state, program, plan.group).forEach((e) => add(e.id, d, setsText(e))))
  return { days, rows: [...rows.values()].map((r) => ({ ...r, cells: r.cells.map((c) => c.join(', ')) })) }
}
