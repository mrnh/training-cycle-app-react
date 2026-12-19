import ExerciseHistory from '../screens/ExerciseHistory'
import FinishedWorkout from './FinishedSession'
import ScreenHeader from './ScreenHeader'
import { finishedDate } from '../format'
import { sessionName } from '../plan'
import useScreenStack from '../useScreenStack'
import { t } from '../i18n'

/**
 * One finished workout with its sets and weights: `workout` is { cycle (index), plan }. An exercise's
 * name opens its history on top, and "back" returns here.
 */
export default function WorkoutScreen({ state, workout, backLabel, onBack }) {
  const { top, open, back } = useScreenStack()
  const ex = top && state.catalog.find((x) => x.id === top.exerciseId)
  if (ex) return <ExerciseHistory state={state} ex={ex} backLabel={t('history.backToWorkout')} onBack={back} />
  return (
    <div className="screen">
      <ScreenHeader
        title={sessionName(workout.plan)}
        subtitle={finishedDate(state.cycles[workout.cycle].finished[workout.plan.key])}
        backLabel={backLabel}
        onBack={onBack}
      />
      <FinishedWorkout
        state={state}
        cycleIndex={workout.cycle}
        planKey={workout.plan.key}
        onOpenExercise={(exerciseId) => open({ screen: 'exercise', exerciseId })}
        onDeleted={onBack}
      />
    </div>
  )
}
