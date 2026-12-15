/*
 * One week of a cycle as a table: a column per session (training day), a row per exercise the week
 * plans (main lifts first, then accessory work), each cell the planned sets without weights.
 * Moved exercises (see moves.js) stay in the day they were planned, with where they went, and show
 * in the day they were moved to, with where they came from.
 */
import { exerciseName, groupList, movesOf } from './exercises'
import { entryCompleted } from './history'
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
 * { days: the week's sessions, rows: [{ id, name, cells }] } with one cell per day: { text ('' when
 * not planned), arrow } where arrow says what a move did to the cell, or is null:
 * - { kind: 'gone' }: the accessory was moved to another day of this week (its sets show there);
 * - { kind: 'from', from, span, done }: moved here from another day of this week, `span` days back;
 * - { kind: 'out', to, done }: moved to a later week, the sets still shown (faded);
 * - { kind: 'in', from, done }: moved here from an earlier week.
 * `done`: it was done in the session it was moved to.
 * Each cell also has `done`: the exercise was completed in that day's finished session (all of its sets).
 */
export function weekTable(state, cycle, week) {
  const program = programOf(cycle)
  const days = program.weeks[week - 1]
  const rows = new Map()
  const row = (id) => {
    if (!rows.has(id)) rows.set(id, { id, name: exerciseName(state, id), cells: days.map(() => ({ main: [], acc: null, arrow: null })) })
    return rows.get(id)
  }
  // Main lifts first, then the accessory work of each session's group
  days.forEach((plan, d) => mainLifts(cycle, plan).forEach((p) => row(liftOf(cycle, p)).cells[d].main.push(setsText(mainPrescription(cycle, p)))))
  days.forEach((plan, d) => groupList(state, program, plan.group).forEach((e) => (row(e.id).cells[d].acc = setsText(e))))
  for (const m of movesOf(cycle)) {
    const from = days.findIndex((p) => p.key === m.from)
    const to = days.findIndex((p) => p.key === m.to)
    const done = moveDone(cycle, m)
    if (from >= 0) {
      const cell = row(m.id).cells[from]
      cell.arrow = to >= 0 ? { kind: 'gone' } : { kind: 'out', to: dayLabel(m.to), done }
      if (to >= 0) cell.acc = null // it is shown in the day it moved to
    }
    if (to >= 0) {
      const cell = row(m.id).cells[to]
      const origin = sessionsOf(cycle).find((p) => p.key === m.from)
      const entry = origin && groupList(state, program, origin.group).find((e) => e.id === m.id) // as the session it belongs to prescribes
      if (entry) cell.acc = setsText(entry)
      cell.arrow = from >= 0 ? { kind: 'from', from: dayLabel(m.from), span: to - from, done } : { kind: 'in', from: dayLabel(m.from), done }
    }
  }
  const text = ({ main, acc }) => [...main, ...(acc ? [acc] : [])].join(', ')
  // Completed: what the day has of the exercise is in its finished session with every set ticked (a faded, moved-away cell is not)
  const completed = (day, id, { main, acc, arrow }) => {
    if (arrow?.kind === 'out' || (!main.length && !acc)) return false
    const entries = (kind) => cycle.finished[days[day].key]?.entries.filter((e) => e.kind === kind && e.exerciseId === id) ?? []
    const ok = (list) => list.length > 0 && list.every(entryCompleted)
    return (!main.length || ok(entries('main'))) && (!acc || ok(entries('secondary')))
  }
  return { days, rows: [...rows.values()].map((r) => ({ ...r, cells: r.cells.map((c, d) => ({ text: text(c), arrow: c.arrow, done: completed(d, r.id, c) })) })) }
}
