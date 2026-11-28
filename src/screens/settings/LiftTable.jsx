import { exerciseName } from '../../exercises'
import { fmt, unit } from '../../format'
import { goalWeight, programOf, usesTrainingMax } from '../../plan'
import { t } from '../../i18n'

/**
 * Main lifts with their numbers (empty slots left out): on the Settings card and the Current cycle
 * screen. 1RM → goal for programs with a re-test, 1RM → training max for programs that work from
 * one, else just the number.
 */
export default function LiftTable({ state, cycle }) {
  const program = programOf(cycle)
  const trainingMax = usesTrainingMax(program)
  return (
    <div className="lift-table">
      {cycle.primaries.filter(Boolean).map((id) => {
        const goal = goalWeight(cycle, id)
        const rm = cycle.oneRM[id]
        return (
          <div className="lift-row" key={id}>
            <span>{exerciseName(state, id)}</span>
            {goal == null && !trainingMax ? (
              // No goal and no training max: just the number
              <span className="lift-only">{fmt(rm)} {unit()}</span>
            ) : (
              <>
                <span><span className="sr-only">{t(trainingMax ? 'settings.rmPlaceholder' : 'cycle.start')} </span>{fmt(rm)} {unit()}</span>
                <span className="muted" aria-hidden="true">→</span>
                <strong>
                  <span className="sr-only">{t(trainingMax ? 'settings.trainingMax' : 'cycle.goal')} </span>
                  {fmt(trainingMax ? rm * program.maxFactor : goal)} {unit()}
                </strong>
              </>
            )}
          </div>
        )
      })}
    </div>
  )
}
