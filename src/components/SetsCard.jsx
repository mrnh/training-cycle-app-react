import { useState } from 'react'
import CommentDialog from './CommentDialog'
import CommentIcon from './CommentIcon'
import CurrentSetBar from './CurrentSetBar'
import { TimerSlot } from './TimerSlot'
import Planned from './Planned'
import RestSetting from './RestSetting'
import SetsDialog from './SetsDialog'
import { prescriptionText } from '../exercises'
import { meetsPlan, setText } from '../history'
import { t } from '../i18n'
import { useLongPress } from '../useLongPress'

/**
 * One exercise card, the same for main lifts and accessory work, in an open session and when
 * correcting a finished one: prescription (and last time) with rest, comment and pen on the
 * right, a toggle per set with its reps@weight underneath, then `children` (the rest timer).
 * `focus` marks the exercise the workout is at ('current') or one that is not ('dimmed': greyed out and cut
 * down to name, plan (not the last-time line), a comment and, once a set is ticked, its sets; tapping it calls `onFocus`, which brings
 * everything back; when all its sets are ticked it shrinks to name, sets and comment); without it the card looks as usual. `locked` disables the set toggles (a session not started yet). `sets` are the logged values ({ w, r, done }, null = not entered), one per set; `hints` what an
 * empty value stands for. A `bodyweight` exercise shows and asks for no weight. Where the data lives is up to the callbacks.
 */
export default function SetsCard({
  name, pres, lastLine, highlight, hint, focus, onFocus, sets: loggedSets, hints: plannedHints, bodyweight = false, editable, locked,
  comment, onComment, rest, onRest, onToggle, onSaveSets, onRemove, moves, children,
}) {
  // A bodyweight exercise has no weight: whatever is stored, it counts as 0 here
  const sets = bodyweight ? loggedSets.map((s) => ({ ...s, w: 0 })) : loggedSets
  const hints = bodyweight ? plannedHints.map((h) => ({ ...h, w: 0 })) : plannedHints
  const [commenting, setCommenting] = useState(false)
  const [editing, setEditing] = useState(false)
  const shown = (i) => ({ w: sets[i].w ?? hints[i].w ?? null, r: sets[i].r ?? hints[i].r ?? null })
  // A set's reps@weight shows under its toggle only where it differs from the plan
  const deviates = (i) => {
    const s = shown(i)
    return s.w !== (hints[i].w ?? null) || s.r !== (hints[i].r ?? null)
  }
  const cols = Math.min(sets.length, 6)
  // The current exercise shows the set to do next (the first one not ticked) in a bar at the bottom of the screen
  const next = focus === 'current' ? sets.findIndex((s) => !s.done) : -1
  const nextReps = next >= 0 ? shown(next).r : null
  const [barTimer, setBarTimer] = useState(null) // the bar's spot for the rest timer's countdown
  // An exercise the workout is not at is cut down: its name and plan (without the last-time line), a comment if there is one, and its sets once any is
  // ticked (its progress). Rest time, comment and pen icons, the sets of an untouched exercise and its timer come back
  // when it is tapped and gets the focus.
  const dimmed = focus === 'dimmed'
  const started = sets.some((s) => s.done)
  // One that is all ticked shrinks further, to name, sets and comment
  const finished = dimmed && sets.length > 0 && sets.every((s) => s.done)

  return (
    <section
      className={`card ${highlight ? 'highlight' : ''} ${focus ? `is-${focus}` : ''}`}
      onClick={focus === 'dimmed' ? onFocus : undefined}
    >
      {/* Name on the left; comment (filled when one is saved) and the pen for all sets on the right */}
      <div className="card-head">
        <h2>{name}</h2>
        {editable && (!dimmed || comment) && (
          <span className="card-actions">
            {!dimmed && <RestSetting rest={rest} onSave={onRest} label={name} />}
            <button
              className="icon-action"
              aria-label={comment ? t('sets.commentOf', { name, comment }) : t('sets.addCommentTo', { name })}
              onClick={() => setCommenting(true)}
            >
              <CommentIcon filled={!!comment} />
            </button>
            {!dimmed && (
              <button className="sec-pen" aria-label={t('sets.editSets', { name })} onClick={() => setEditing(true)}>
                ✎
              </button>
            )}
          </span>
        )}
      </div>
      {!finished && (pres || (lastLine && !dimmed)) && (
        <div className="card-plan">
          {pres && <Planned sets={pres.sets} reps={pres.reps} weight={pres.weight} perSet={pres.perSet} bodyweight={bodyweight} />}
          {lastLine && !dimmed && <p className="muted small">{lastLine}</p>}
        </div>
      )}
      {hint && <p className="small">{hint}</p>}
      {/* Toggles in equal columns that line up with the timer segments below, lines of up to 6
          sets; a set done differently from the plan shows its reps@weight underneath */}
      {(!dimmed || started) && <div className="sec-sets" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {sets.map((s, i) => {
          const done = !!s.done
          const line = Math.floor(i / 6)
          const col = (i % 6) + 1
          return [
            <SetToggle
              key={`t${i}`}
              className={`set-toggle ${done ? 'is-done' : ''} ${done && !meetsPlan(shown(i), hints[i]) ? 'off-target' : ''}`}
              style={{ gridRow: line * 2 + 1, gridColumn: col }}
              done={done}
              disabled={locked}
              label={t(done ? (meetsPlan(shown(i), hints[i]) ? 'sets.toggleDone' : 'sets.toggleBelow') : 'sets.toggle', { n: i + 1, text: setText(shown(i)) })}
              onClick={() => onToggle(i, shown(i))}
              onLong={editable && !dimmed ? () => setEditing(true) : null}
            >
              {i + 1}
            </SetToggle>,
            deviates(i) && (
              <span key={`v${i}`} className="sec-value" style={{ gridRow: line * 2 + 2, gridColumn: col }}>
                {/* May break at the spaces when the column is narrow (5–6 sets) */}
                {setText(shown(i), false)}
              </span>
            ),
          ]
        })}
      </div>}
      {commenting && (
        <CommentDialog title={t('sets.commentTitle', { name })} value={comment} onSave={onComment} onClose={() => setCommenting(false)} />
      )}
      {editing && (
        <SetsDialog
          title={t('sets.setsTitle', { name })}
          planned={pres && prescriptionText(pres, bodyweight)}
          bodyweight={bodyweight}
          rows={sets.map((s) => ({ w: s.w ?? null, r: s.r ?? null }))}
          done={sets.map((s) => !!s.done)}
          hints={hints}
          onSave={onSaveSets}
          moves={moves?.map((m) => ({
            ...m,
            onMove: () => {
              setEditing(false)
              m.onMove()
            },
          }))}
          onRemove={
            onRemove &&
            (() => {
              setEditing(false)
              onRemove()
            })
          }
          onClose={() => setEditing(false)}
        />
      )}
      {nextReps ? (
        <CurrentSetBar set={next + 1} reps={nextReps} plus={!!hints[next].plus} weight={shown(next).w} onSlot={setBarTimer}
          label={t('sets.toggle', { n: next + 1, text: setText(shown(next)) })} onTick={() => onToggle(next, shown(next))} />
      ) : null}
      <TimerSlot.Provider value={nextReps ? barTimer : null}>{!dimmed && children}</TimerSlot.Provider>
    </section>
  )
}

/** A set's round toggle: a tap ticks it, holding it opens the sets dialog (`onLong`, when there is one). */
function SetToggle({ done, label, onClick, onLong, children, ...rest }) {
  const press = useLongPress(onLong, onClick)
  return (
    <button aria-pressed={done} aria-label={label} {...rest} {...press}>
      {children}
    </button>
  )
}
