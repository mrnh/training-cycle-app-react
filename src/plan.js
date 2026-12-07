/*
 * What a cycle plans: its program and the options it was started with, the planned sets and
 * weights of a session, the cycle's goal and what the next cycle starts from, and its dates. The
 * plan itself is data in programs.js; everything here reads it through the cycle.
 */

import { DEFAULT_PROGRAM, PROGRAMS, allVariants, sessionKey } from './programs'
import { t } from './i18n'
import { addDays, dateFormat, fmtDateShort, isoDay, round1, roundToStep, unit } from './format'

// The plan itself (weeks, sessions, sets and percentages) is data in programs.js. Each cycle
// names its program (cycle.program); cycles stored before programs existed have none and ran
// the default one.
export { DEFAULT_PROGRAM, PROGRAMS, sessionKey }
export const programById = (id) => PROGRAMS.find((p) => p.id === id) ?? DEFAULT_PROGRAM
/** The plan a cycle follows: its program with the options chosen when it was started. */
export const programOf = (cycle) => programById(cycle.program).variant(cycle.options)
export const sessionsOf = (cycle) => programOf(cycle).sessions
// The main-lift slots a new cycle of the default program starts with (stored per cycle)
export const DEFAULT_PRIMARIES = DEFAULT_PROGRAM.defaultLifts
/** Whether a program works from a training max, which the main-lift fields then show next to each 1RM. */
export const usesTrainingMax = (program) => Object.values(program.options).some((o) => o.below)
/** Name of a program, from the language file. */
export const programName = (program) => t(`programs.${program.id}.name`)
/** Sessions per week of a program as text: "3", or "2–4" when the weeks differ. */
export function sessionsPerWeekText(program) {
  const counts = program.weeks.map((w) => w.length)
  // A shorter last week is just what is left over; it doesn't count
  const regular = counts.length > 1 && counts.at(-1) < Math.max(...counts) ? counts.slice(0, -1) : counts
  const min = Math.min(...regular)
  const max = Math.max(...regular)
  return { text: min === max ? `${min}` : `${min}–${max}`, count: max }
}
/**
 * What a program looks like at a glance, over all its options (the weeks depend on the training
 * days): ["16 sessions (4 to 6 weeks)", "4 main lifts"].
 */
export function programFacts(program) {
  const variants = allVariants(program)
  const range = (numbers) => {
    const min = Math.min(...numbers)
    const max = Math.max(...numbers)
    return { min, max, same: min === max }
  }
  const sessions = range(variants.map((v) => v.sessions.length))
  const weeks = range(variants.map((v) => v.weekCount))
  return [
    t('program.sessions', {
      count: sessions.max,
      sessions: sessions.same ? `${sessions.min}` : t('program.range', sessions),
      weeks: weeks.same ? t('cycle.weeks', { count: weeks.min }) : t('program.weeksRange', weeks),
    }),
    t('program.lifts', { count: program.defaultLifts.length }),
  ]
}
/** How sessions are named everywhere: "Session 1.2" = week 1, session 2; "Extra session" for one outside the program. */
export const sessionName = ({ week, session, unplanned }) => (unplanned ? t('format.unplannedName') : t('format.sessionName', { week, session }))
/*
 * Extra sessions are workouts outside the program ("u1", "u2", … in the order they were started).
 * They live in the cycle that was current, like any session: the draft in cycle.active / logs,
 * the record in cycle.finished. They are no part of its plan, so they never count towards its
 * progress or its re-test, but their sets count for an exercise's history, chart and personal bests.
 */
export const isUnplannedKey = (key) => /^u\d+$/.test(key)
export const unplannedPlan = (key) => ({ key, unplanned: true, group: undefined, primaries: [] })
/** The key for the next extra session of a cycle. */
export function nextUnplannedKey(cycle) {
  const keys = [...Object.keys(cycle.finished), cycle.active?.key].filter((k) => k && isUnplannedKey(k))
  return `u${Math.max(0, ...keys.map((k) => +k.slice(1))) + 1}`
}
// Where extra sessions come in the order of a cycle's sessions: after all planned ones
const UNPLANNED_ORDER = 1000
/** Every finished session of a cycle, planned ones in plan order, then extra ones: [{ plan, order, record }]. */
export function finishedSessions(cycle) {
  const planned = sessionsOf(cycle).map((plan, order) => ({ plan, order }))
  const unplanned = Object.keys(cycle.finished)
    .filter(isUnplannedKey)
    .sort((a, b) => +a.slice(1) - +b.slice(1))
    .map((key) => ({ plan: unplannedPlan(key), order: UNPLANNED_ORDER + +key.slice(1) }))
  return [...planned, ...unplanned].filter(({ plan }) => cycle.finished[plan.key]).map((x) => ({ ...x, record: cycle.finished[x.plan.key] }))
}
export function parseKey(key) {
  const [, w, s] = key.match(/^w(\d+)s(\d+)$/)
  return { week: +w, session: +s }
}
/** The plan of a session of the cycle's program, by week and session number (both from 1). */
export const sessionPlan = (cycle, week, session) => programOf(cycle).weeks[week - 1][session - 1]

/** Catalog id of the exercise in a planned main-lift slot for this cycle; null = empty slot. */
export const liftOf = (cycle, p) => cycle.primaries[p.slot] ?? null
/** The planned main lifts of a session whose slot has an exercise in this cycle. */
export const mainLifts = (cycle, plan) => plan.primaries.filter((p) => liftOf(cycle, p))
/** The session of the cycle's program with the re-test of a main-lift slot, and that planned set. */
function retestOf(cycle, slot) {
  for (const plan of sessionsOf(cycle)) {
    const p = plan.primaries.find((x) => x.slot === slot && x.retest)
    if (p) return { plan, p }
  }
  return null
}
/** A weight a program gives in kg, in the unit shown (doubled in lbs, like the suggested increases). */
export const addedWeight = (kg) => round1(kg * (unit() === 'lbs' ? 2 : 1))
/**
 * The options a program starts with in the setup screen: its defaults, with typed numbers (weights
 * given in kg) in the unit in use. `options` (a previous cycle's) fill in where they are valid.
 */
export function startOptions(program, options = {}) {
  return Object.fromEntries(
    Object.entries(program.options).map(([name, o]) => {
      if (!o.input) return [name, options[name] ?? o.default]
      return [name, typeof options[name] === 'number' || options[name] === null ? options[name] : addedWeight(o.default)]
    }),
  )
}
/** The planned weight at a percentage of a main lift's number (1RM, or training max) plus the fixed `add` some programs add (in the same unit), rounded like every planned weight. */
const plannedWeight = (cycle, id, pct, add = 0) => roundToStep((cycle.oneRM[id] * pct) / 100 + add)
/** The cycle's goal for a main lift: its re-test single, the heaviest planned weight. Null for programs without a re-test. */
export function goalWeight(cycle, id) {
  const r = retestOf(cycle, cycle.primaries.indexOf(id))
  return r ? plannedWeight(cycle, id, r.p.pct, r.p.add) : null
}
/** The planned sets of a main lift in a session: [{ w, r, plus }], the same for every set unless the plan has setPlan. */
export function plannedSets(cycle, p) {
  const id = liftOf(cycle, p)
  const setPlan = p.setPlan ?? Array.from({ length: p.sets }, () => ({ reps: p.reps, pct: p.pct }))
  return setPlan.map((s) => ({ w: plannedWeight(cycle, id, s.pct, p.add), r: s.reps, ...(s.plus && { plus: true }) }))
}
/** The weight of a planned main lift: of its (last) top set. */
export const targetWeight = (cycle, p) => plannedSets(cycle, p).at(-1).w
/** { sets, reps, weight } of a planned main lift, plus perSet [{ w, r, plus }] when its sets differ. */
export function mainPrescription(cycle, p) {
  return { sets: p.sets, reps: p.reps, weight: targetWeight(cycle, p), ...(p.setPlan && { perSet: plannedSets(cycle, p) }) }
}
/**
 * What the next cycle suggests to add to a main lift's number (programs without a re-test), else
 * null. The program's increase is for the maximum the percentages apply to; with a 1RM entered
 * (maxFactor 0.9) that is a little more.
 */
export function suggestedIncrease(cycle, id) {
  const program = programOf(cycle)
  const inc = program.increase?.[cycle.primaries.indexOf(id)]
  return inc == null ? null : round1(addedWeight(inc) / program.maxFactor)
}
/**
 * The numbers the next cycle starts from, per main lift: { value, increase } for programs that
 * suggest an increase, else { value, result } with the re-test result (result false: not ticked,
 * the number is kept).
 */
export function nextCycleNumbers(cycle) {
  const results = retestResults(cycle)
  return Object.fromEntries(
    cycle.primaries.filter(Boolean).map((id) => {
      const increase = suggestedIncrease(cycle, id)
      return [id, increase != null ? { value: round1(cycle.oneRM[id] + increase), increase } : { value: results[id] ?? cycle.oneRM[id], result: results[id] != null }]
    }),
  )
}
/** Empty lift rows for a program: its default lifts, no numbers yet. */
export const emptyLifts = (program) => program.defaultLifts.map((id) => ({ id, rm: null }))
/** Main-lift slots being edited ([{ id, rm }], id '' = empty): at least one lift, and a 1RM for each picked lift. */
export function mainLiftsError(rows) {
  const picked = rows.filter((r) => r.id)
  if (!picked.length) return t('errors.pickMainLift')
  if (picked.some((r) => !(r.rm > 0))) return t('errors.enterRm')
  return ''
}

export const isFinished = (cycle, plan) => !!cycle.finished[plan.key]

/** An aborted cycle was ended early (cycle.abortedAt = the day); it stays in the history. */
export const cycleAborted = (cycle) => !!cycle.abortedAt

/**
 * The re-test single for each main lift as it was ticked when its re-test session was finished;
 * null if not ticked. Records from before 0.20.0 have no stored result: their ticked set counts.
 */
export function retestResults(cycle) {
  const out = {}
  cycle.primaries.forEach((id, slot) => {
    if (!id) return
    const rec = cycle.finished[retestOf(cycle, slot)?.plan.key]
    const e = rec?.entries.find((x) => x.kind === 'main' && x.retest && x.exerciseId === id)
    if (!e) out[id] = null
    else if ('result' in e) out[id] = e.result
    else out[id] = e.sets[0]?.done ? e.sets[0].w : null
  })
  return out
}

/** The cycle is complete once every session of its last week (the re-tests) is finished. */
export const cycleComplete = (cycle) => programOf(cycle).weeks.at(-1).every((plan) => isFinished(cycle, plan))

export const weekStart = (cycle, week) => addDays(cycle.startDate, (week - 1) * 7)
// "9.11." or, in US format, "11/9"
export const dayMonth = (d) => (dateFormat() === 'mdy' ? `${d.getMonth() + 1}/${d.getDate()}` : `${d.getDate()}.${d.getMonth() + 1}.`)
/** The cycle's last day (ISO date): the end of its last week, as the program plans it. */
export const cycleEnd = (cycle) => isoDay(addDays(cycle.startDate, programOf(cycle).weekCount * 7 - 1))
/** The cycle has started once one of its planned sessions is open or finished: its start date is then fixed. */
export const cycleStarted = (cycle) => (!!cycle.active && !isUnplannedKey(cycle.active.key)) || Object.keys(cycle.finished).some((k) => !isUnplannedKey(k))
/** The whole cycle, first to last day: "16.11.26 – 17.1.27" */
export const cycleRange = (cycle) => `${fmtDateShort(cycle.startDate)} – ${fmtDateShort(cycleEnd(cycle))}`
/** "23.11. – 29.11." */
export const weekEnd = (cycle, week) => addDays(cycle.startDate, (week - 1) * 7 + 6)
export const weekRange = (cycle, week) => `${dayMonth(weekStart(cycle, week))} – ${dayMonth(weekEnd(cycle, week))}`
/** The week that holds the next unstarted session (the last week once everything is done). */
export const currentWeek = (cycle) => {
  const weeks = programOf(cycle).weeks
  const i = weeks.findIndex((plans) => plans.some((p) => !isFinished(cycle, p)))
  return (i < 0 ? weeks.length : i + 1)
}
