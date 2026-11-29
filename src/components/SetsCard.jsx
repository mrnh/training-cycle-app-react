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

/**
 * One exercise card, the same for main lifts and accessory work, in an open session and when
 * correcting a finished one: prescription (and last time) with rest, comment and pen on the
 * right, a toggle per set with its reps@weight underneath, then `children` (the rest timer).
 * `focus` marks the exercise the workout is at ('current') or one that is not ('dimmed': greyed out, and
 * tapping it calls `onFocus`); without it the card looks as usual. `locked` disables the set toggles (a session not started yet). `sets` are the logged values ({ w, r, done }, null = not entered), one per set; `hints` what an
 * empty value stands for. Where the data lives is up to the callbacks.
 */
export default function SetsCard({
  name, pres, lastLine, highlight, hint, focus, onFocus, sets, hints, editable, locked,
  comment, onComment, rest, onRest, onToggle, onSaveSets, onRemove, children,
}) {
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

  return (
    <section
      className={`card ${highlight ? 'highlight' : ''} ${focus ? `is-${focus}` : ''}`}
      onClick={focus === 'dimmed' ? onFocus : undefined}
    >
      {/* Name on the left; comment (filled when one is saved) and the pen for all sets on the right */}
      <div className="card-head">
        <h2>{name}</h2>
        {editable && (
          <span className="card-actions">
            <RestSetting rest={rest} onSave={onRest} label={name} />
            <button
              className="icon-action"
              aria-label={comment ? t('sets.commentOf', { name, comment }) : t('sets.addCommentTo', { name })}
              onClick={() => setCommenting(true)}
            >
              <CommentIcon filled={!!comment} />
            </button>
            <button className="sec-pen" aria-label={t('sets.editSets', { name })} onClick={() => setEditing(true)}>
              ✎
            </button>
          </span>
        )}
      </div>
      {(pres || lastLine) && (
        <div className="card-plan">
          {pres && <Planned sets={pres.sets} reps={pres.reps} weight={pres.weight} perSet={pres.perSet} />}
          {lastLine && <p className="muted small">{lastLine}</p>}
        </div>
      )}
      {hint && <p className="small">{hint}</p>}
      {/* Toggles in equal columns that line up with the timer segments below, lines of up to 6
          sets; a set done differently from the plan shows its reps@weight underneath */}
      <div className="sec-sets" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {sets.map((s, i) => {
          const done = !!s.done
          const line = Math.floor(i / 6)
          const col = (i % 6) + 1
          return [
            <button
              key={`t${i}`}
              className={`set-toggle ${done ? 'is-done' : ''} ${done && !meetsPlan(shown(i), hints[i]) ? 'off-target' : ''}`}
              style={{ gridRow: line * 2 + 1, gridColumn: col }}
              aria-pressed={done}
              disabled={locked}
              aria-label={t(done ? (meetsPlan(shown(i), hints[i]) ? 'sets.toggleDone' : 'sets.toggleBelow') : 'sets.toggle', { n: i + 1, text: setText(shown(i)) })}
              onClick={() => onToggle(i, shown(i))}
            >
              {i + 1}
            </button>,
            deviates(i) && (
              <span key={`v${i}`} className="sec-value" style={{ gridRow: line * 2 + 2, gridColumn: col }}>
                {/* May break before "@" when the column is narrow (5–6 sets) */}
                {setText(shown(i), false).replace('@', '​@')}
              </span>
            ),
          ]
        })}
      </div>
      {commenting && (
        <CommentDialog title={t('sets.commentTitle', { name })} value={comment} onSave={onComment} onClose={() => setCommenting(false)} />
      )}
      {editing && (
        <SetsDialog
          title={t('sets.setsTitle', { name })}
          planned={pres && prescriptionText(pres)}
          rows={sets.map((s) => ({ w: s.w ?? null, r: s.r ?? null }))}
          hints={hints}
          onSave={onSaveSets}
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
        <CurrentSetBar set={next + 1} total={sets.length} reps={nextReps} plus={!!hints[next].plus} weight={shown(next).w} onSlot={setBarTimer}
          label={t('sets.toggle', { n: next + 1, text: setText(shown(next)) })} onTick={() => onToggle(next, shown(next))} />
      ) : null}
      <TimerSlot.Provider value={nextReps ? barTimer : null}>{children}</TimerSlot.Provider>
    </section>
  )
}
