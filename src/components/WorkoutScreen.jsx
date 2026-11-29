import FinishedWorkout from './FinishedSession'
import ScreenHeader from './ScreenHeader'
import { finishedDate } from '../format'
import { sessionName } from '../plan'

/** One finished workout with its sets and weights: `workout` is { cycle (index), plan }. */
export default function WorkoutScreen({ state, workout, backLabel, onBack }) {
  return (
    <div className="screen">
      <ScreenHeader
        title={sessionName(workout.plan)}
        subtitle={finishedDate(state.cycles[workout.cycle].finished[workout.plan.key])}
        backLabel={backLabel}
        onBack={onBack}
      />
      <FinishedWorkout state={state} cycleIndex={workout.cycle} planKey={workout.plan.key} />
    </div>
  )
}
