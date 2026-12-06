import { useState } from 'react'
import CommentIcon from '../components/CommentIcon'
import Sheet from '../components/Sheet'
import useConfirm from '../components/useConfirm'
import { groupList } from '../exercises'
import { fmt, fmtDate, fmtDateShort } from '../format'
import { bestByReps, exerciseHistory, setsSummary } from '../history'
import { isUnplannedKey, programOf, sessionName, sessionsOf, unplannedPlan } from '../plan'
import { currentCycle, update } from '../store'
import ScreenHeader from '../components/ScreenHeader'
import ProgressChart from '../components/ProgressChart'
import WorkoutScreen from '../components/WorkoutScreen'
import useScreenStack from '../useScreenStack'
import { t } from '../i18n'

/** One exercise: name and best weights, every finished session it was done in (newest first), delete. */
export default function ExerciseHistory({ state, ex, onBack, backLabel = t('common.back') }) {
  // Groups of the current program that use it (deleting is blocked until it is removed there)
  const program = programOf(currentCycle(state))
  const groups = program.groups.filter((g) => groupList(state, program, g).some((e) => e.id === ex.id))
  const mainLift = state.cycles.some((c) => c.primaries.includes(ex.id))
  // Main-lift and accessory entries together; only ticked sets count
  const rows = exerciseHistory(state, ex.id) // oldest first
  const best = bestByReps(rows)
  const history = [...rows].reverse() // newest first
  const [comment, setComment] = useState(null) // history row whose comment is shown
  // The workout a tap on the progress chart opens, on top of this screen
  const { top, open, back } = useScreenStack()
  const openWorkout = (p) => {
    const plan = isUnplannedKey(p.planKey) ? unplannedPlan(p.planKey) : sessionsOf(state.cycles[p.cycle])[p.order]
    open({ screen: 'workout', cycle: p.cycle, plan })
  }
  const [renaming, setRenaming] = useState(false)

  const edit = ({ name, bodyweight }) =>
    update((d) => {
      const e = d.catalog.find((x) => x.id === ex.id)
      e.name = name
      if (bodyweight) e.bodyweight = true
      else delete e.bodyweight
    })
  const [confirmDialog, confirm] = useConfirm()
  async function remove() {
    const ok = await confirm({
      title: t('exerciseHistory.deleteTitle', { name: ex.name }),
      message: t('exerciseHistory.deleteMessage'),
      confirmLabel: t('exerciseHistory.delete'),
      danger: true,
    })
    if (!ok) return
    onBack()
    update((d) => {
      d.catalog = d.catalog.filter((e) => e.id !== ex.id)
      // Also from the accessory work of other programs, where it can't be removed by hand from here
      for (const lists of Object.values(d.groups)) for (const g of Object.keys(lists)) lists[g] = lists[g].filter((e) => e.id !== ex.id)
    })
  }
  // Sessions finished before dates were recorded fall back to their name
  const when = (h) => (h.date ? fmtDate(h.date) : sessionName(h))

  if (top?.screen === 'workout') {
    return <WorkoutScreen state={state} workout={top} backLabel={t('exerciseHistory.backToExercise')} onBack={back} />
  }

  return (
    <div className="screen">
      <ScreenHeader title={t('exerciseHistory.title')} backLabel={backLabel} onBack={onBack} />

      <section className="card">
        <div className="sec-head">
          <h2>{ex.name}</h2>
          <button className="sec-pen" aria-label={t('exerciseHistory.rename', { name: ex.name })} onClick={() => setRenaming(true)}>
            ✎
          </button>
        </div>
        {/* Bodyweight exercises have no weight to rank */}
        {!ex.bodyweight && (
          <>
            <h3>{t('exerciseHistory.personalBests')}</h3>
            {/* Heaviest ticked set for exactly that many reps, and when; empty = never done */}
            <table className="rm-table">
              <thead>
                <tr>{best.map((_, i) => <th key={i}>{t('exerciseHistory.rm', { n: i + 1 })}</th>)}</tr>
              </thead>
              <tbody>
                <tr>
                  {best.map((b, i) => (
                    <td key={i}>
                      {b && (
                        <>
                          <strong>{fmt(b.w)}</strong>
                          {b.date && <span className="rm-date">{fmtDateShort(b.date)}</span>}
                        </>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </>
        )}
      </section>

      <section className="card">
        <ProgressChart rows={rows} bodyweight={!!ex.bodyweight} onOpen={openWorkout} />
      </section>

      <section className="card">
        <h2>{t('exerciseHistory.history')}</h2>
        {history.length ? (
          <ul className="history">
            {history.map((h) => (
              <li key={`${h.cycle}:${h.order}:${h.kind}`}>
                <span className="date">{when(h)}</span>
                <span>{setsSummary(ex.bodyweight ? h.sets.map((x) => ({ ...x, w: 0 })) : h.sets)}</span>
                {h.note ? (
                  <button className="comment-btn" aria-label={t('exerciseHistory.commentFrom', { when: when(h) })} onClick={() => setComment(h)}>
                    <CommentIcon filled />
                  </button>
                ) : (
                  <span />
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted small">{t('exerciseHistory.empty')}</p>
        )}
      </section>

      <section className="card">
        {/* Deleting is blocked while the exercise is in use */}
        {mainLift ? (
          <p className="muted small">{t('exerciseHistory.isMain')}</p>
        ) : groups.length ? (
          <p className="muted small">
            {t('exerciseHistory.usedIn', { groups: groups.join(', ') })}
          </p>
        ) : null}
        <button className="danger" onClick={remove} disabled={mainLift || groups.length > 0}>
          {t('exerciseHistory.deleteExercise')}
        </button>
      </section>

      {confirmDialog}
      {renaming && <EditDialog ex={ex} onSave={edit} onClose={() => setRenaming(false)} />}

      {comment && (
        <CommentView
          title={t('exerciseHistory.commentTitle', { when: when(comment), session: sessionName(comment) })}
          text={comment.note}
          onClose={() => setComment(null)}
        />
      )}
    </div>
  )
}

/** Read-only view of a comment from a finished session (CommentDialog edits one). */
function CommentView({ title, text, onClose }) {
  return (
    <Sheet onClose={onClose} onSubmit={onClose}>
      <div>
        <h2>{t('exerciseHistory.comment')}</h2>
        <p className="muted small">{title}</p>
      </div>
      <p className="comment-text">{text}</p>
      <div className="button-row end">
        <button type="submit" className="primary">{t('exerciseHistory.close')}</button>
      </div>
    </Sheet>
  )
}

function EditDialog({ ex, onSave, onClose }) {
  const [draft, setDraft] = useState(ex.name)
  const [bodyweight, setBodyweight] = useState(!!ex.bodyweight)
  function save() {
    if (!draft.trim()) return
    onSave({ name: draft.trim(), bodyweight })
    onClose()
  }
  return (
    <Sheet onClose={onClose} onSubmit={save} focusInput>
      <h2>{t('exerciseHistory.renameTitle')}</h2>
      <label className="field">
        <span>{t('exerciseHistory.nameLabel')}</span>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} />
      </label>
      <label className="check-row">
        <input type="checkbox" checked={bodyweight} onChange={(e) => setBodyweight(e.target.checked)} />
        <span>{t('exercises.bodyweight')}</span>
      </label>
      <div className="button-row end">
        <button type="button" onClick={onClose}>{t('common.cancel')}</button>
        <button type="submit" className="primary" disabled={!draft.trim()}>{t('common.save')}</button>
      </div>
    </Sheet>
  )
}
