import { unit } from './format'
import { finishedSessions, parseKey } from './plan'
import { t } from './i18n'

/** A CSV field: quoted when it holds a comma, a quote or a line break (quotes doubled); null is empty. */
export function csvField(v) {
  if (v == null) return ''
  const s = String(v)
  return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s
}

const sessionLabel = (key) => {
  const { week, session } = parseKey(key)
  return `${week}.${session}`
}

/** What a set was planned as: the entry's per-set plan, else its one prescription; {} when it has none (an added exercise). */
function plannedSet(prescription, i) {
  if (!prescription) return {}
  const p = prescription.perSet ? (prescription.perSet[i] ?? prescription.perSet.at(-1)) : { w: prescription.weight, r: prescription.reps }
  return { w: p.w, r: p.r }
}

/**
 * Every logged set of every finished workout as CSV, main lifts and accessory work in one table,
 * one row per set. Weights are as stored, in the unit of the settings. A ticked set without numbers
 * stands for the plan, an unticked empty one stays blank. Starts with a byte order mark so Excel
 * reads the umlauts right.
 */
export function workoutsCsv(state) {
  const u = unit()
  const header = [
    'date', 'cycle', 'week', 'session', 'exercise', 'type', 'set', 'plannedReps', 'plannedWeight', 'reps', 'weight', 'done', 'movedFrom', 'comment',
  ].map((k) => t(`csv.${k}`, { unit: u }))
  const rows = [header]
  state.cycles.forEach((cycle, ci) => {
    for (const { plan, record } of finishedSessions(cycle)) {
      for (const e of record.entries) {
        e.sets.forEach((s, i) => {
          const planned = plannedSet(e.prescription, i)
          rows.push([
            record.finishedAt,
            ci + 1,
            plan.week,
            plan.session,
            e.name,
            t(e.kind === 'main' ? 'csv.main' : 'csv.accessory'),
            i + 1,
            planned.r,
            planned.w,
            s.r ?? (s.done ? planned.r : null),
            s.w ?? (s.done ? planned.w : null),
            t(s.done ? 'csv.yes' : 'csv.no'),
            e.movedFrom ? sessionLabel(e.movedFrom) : null,
            e.note,
          ])
        })
      }
    }
  })
  return '\uFEFF' + rows.map((r) => r.map(csvField).join(',')).join('\r\n') + '\r\n'
}
