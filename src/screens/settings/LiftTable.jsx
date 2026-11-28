import { exerciseName } from '../../exercises'
import { fmt, unit } from '../../format'
import { goalWeight } from '../../plan'
import { t } from '../../i18n'

/** Main lifts, start 1RM → goal (empty slots left out): on the Settings card and the Current cycle screen. */
export default function LiftTable({ state, cycle }) {
  return (
    <div className="lift-table">
      {cycle.primaries.filter(Boolean).map((id) => (
        <div className="lift-row" key={id}>
          <span>{exerciseName(state, id)}</span>
          {goalWeight(cycle, id) == null ? (
            // No goal (no re-test in the program): just the number
            <span className="lift-only">{fmt(cycle.oneRM[id])} {unit()}</span>
          ) : (
            <>
              <span><span className="sr-only">{t('cycle.start')} </span>{fmt(cycle.oneRM[id])} {unit()}</span>
              <span className="muted" aria-hidden="true">→</span>
              <strong><span className="sr-only">{t('cycle.goal')} </span>{fmt(goalWeight(cycle, id))} {unit()}</strong>
            </>
          )}
        </div>
      ))}
    </div>
  )
}
