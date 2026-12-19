import { useState } from 'react'
import { PrescriptionDialog } from './Groups'
import Note from './Note'
import NumInput from './NumInput'
import Planned from './Planned'
import useConfirm from './useConfirm'
import { MAX_SETS, exerciseName, isBodyweight } from '../exercises'
import { todayIso, unit } from '../format'
import { entryNotDone, groupSets, setText, setsSummary } from '../history'
import { canUndoRecordMove, deleteImpact, deleteRecord, moveFromRecord, recordMoveTargets, undoRecordMove } from '../moves'
import { parseKey, sessionName, sessionsOf, unplannedPlan } from '../plan'
import { update } from '../store'
import { t } from '../i18n'
import { scrollToY } from '../scroll'

/**
 * A finished workout (of any cycle), shown from its permanent record. "Edit" turns the same
 * cards into a form to correct what was logged: weight, reps and done per set, sets added or
 * removed, comments, exercises added or removed, the session note, the finish date. Every change
 * is saved straight away; "Done" ends editing. The prescription and names stay as they were, and
 * the workout doesn't become open again.
 */
export default function FinishedWorkout({ state, cycleIndex, planKey, onOpenExercise, onDeleted }) {
  const record = state.cycles[cycleIndex].finished[planKey]
  const [editing, setEditing] = useState(false)
  const [adding, setAdding] = useState(false)
  const [confirmDialog, confirm] = useConfirm()

  // Changes the stored record. A re-test result from before 0.20.0 is fixed first, so a
  // correction can't change the next cycle's 1RM.
  const change = (fn) =>
    update((d) => {
      const rec = d.cycles[cycleIndex].finished[planKey]
      for (const e of rec.entries) if (e.retest && !('result' in e)) e.result = e.sets[0]?.done ? e.sets[0].w : null
      fn(rec)
    })
  // An exercise not done can be moved to a later session, in the current cycle only
  const cycle = state.cycles[cycleIndex]
  const plan = sessionsOf(cycle).find((p) => p.key === planKey)
  const movable = !!plan && cycleIndex === state.cycles.length - 1 && !cycle.abortedAt
  const moveOptions = (e) =>
    movable
      ? recordMoveTargets(state, cycle, plan, e).map((target) => ({
          label: t('session.moveTo', { session: sessionName(target) }),
          onMove: () => update((d) => moveFromRecord(d.cycles[cycleIndex], plan, e.exerciseId, target.key)),
        }))
      : []
  const undoMoveOf = (m) => (movable && canUndoRecordMove(cycle, plan, m.exerciseId) ? () => update((d) => undoRecordMove(d.cycles[cycleIndex], plan, m.exerciseId)) : undefined)
  const same = (a) => (b) => a.kind === b.kind && a.exerciseId === b.exerciseId
  const changeEntry = (e, fn) => change((rec) => fn(rec.entries.find(same(e))))

  const removeEntry = async (e) => {
    const ok = await confirm({
      title: t('finished.removeTitle', { name: e.name }),
      message: t('finished.removeMessage'),
      confirmLabel: t('common.remove'),
      danger: true,
    })
    if (ok) change((rec) => (rec.entries = rec.entries.filter((x) => !same(e)(x))))
  }
  const secondaryIds = record.entries.filter((e) => e.kind === 'secondary').map((e) => e.exerciseId)
  const addExercise = ({ id, sets, reps, weight, rest }) =>
    change((rec) =>
      rec.entries.push({
        kind: 'secondary',
        exerciseId: id,
        name: exerciseName(state, id),
        added: true,
        prescription: { sets, reps, weight },
        // The planned sets, to be ticked
        sets: Array.from({ length: sets }, () => ({ w: weight, r: reps, done: false })),
        rest,
      }),
    )

  // Delete the whole record: the session can be done again; moves out of it are undone
  const deleteSession = async () => {
    const target = plan ?? unplannedPlan(planKey)
    const kept = deleteImpact(cycle, target)
    const ok = await confirm({
      title: t('finished.deleteTitle', { session: sessionName(target) }),
      message: `${t('finished.deleteMessage')}${kept ? ` ${t('finished.deleteKept', { count: kept })}` : ''}`,
      confirmLabel: t('finished.deleteSession'),
      danger: true,
    })
    if (!ok) return
    update((d) => deleteRecord(d.cycles[cycleIndex], target))
    onDeleted?.()
  }

  const toggleEditing = () => {
    setEditing(!editing)
    if (editing) scrollToY(0)
  }

  return (
    <>
      <div className="finished-row">
        <button className={`small-btn ${editing ? 'primary' : ''}`} onClick={toggleEditing}>
          {editing ? t('common.done') : t('common.edit')}
        </button>
      </div>

      {editing && (
        <section className="card">
          <h2>{t('finished.date')}</h2>
          {/* Any day up to today; an emptied field keeps the old date */}
          <input
            type="date"
            aria-label={t('finished.dateFinished')}
            value={record.finishedAt ?? ''}
            max={todayIso()}
            onChange={(e) => e.target.value && change((rec) => (rec.finishedAt = e.target.value))}
          />
        </section>
      )}

      {/* Reading: the whole session is one card; editing: one card per exercise */}
      {editing ? (
        <>
          {record.entries.map((e) => (
            <EditEntry key={`${e.kind}-${e.exerciseId}`} e={e} bodyweight={isBodyweight(state, e.exerciseId)} moves={moveOptions(e)} onChange={(fn) => changeEntry(e, fn)} onRemove={() => removeEntry(e)} />
          ))}
          {record.movedOut?.length > 0 && (
            <section className="card session-unit">
              {record.movedOut.map((m) => <MovedEntry key={m.exerciseId} m={m} state={state} cycleIndex={cycleIndex} planKey={planKey} onUndo={undoMoveOf(m)} />)}
            </section>
          )}
        </>
      ) : (
        <section className="card session-unit">
          {record.entries.map((e) => (
            <Entry key={`${e.kind}-${e.exerciseId}`} e={e} bodyweight={isBodyweight(state, e.exerciseId)} onOpen={onOpenExercise && state.catalog.some((x) => x.id === e.exerciseId) ? () => onOpenExercise(e.exerciseId) : undefined} />
          ))}
          {record.movedOut?.map((m) => <MovedEntry key={m.exerciseId} m={m} state={state} cycleIndex={cycleIndex} planKey={planKey} />)}
        </section>
      )}

      {editing && (
        <>
          <button className="add-exercise" onClick={() => setAdding(true)}>
            {t('finished.addExerciseButton')}
          </button>
          <section className="card">
            <h2>{t('finished.sessionNote')}</h2>
            <Note label={t('finished.addSessionNote')} value={record.note} onChange={(text) => change((rec) => (rec.note = text))} />
          </section>
          <button className="primary finish" onClick={toggleEditing}>
            {t('common.done')}
          </button>
          <button className="danger" onClick={deleteSession}>{t('finished.deleteSession')}</button>
        </>
      )}
      {!editing && record.note && (
        <section className="card">
          <h2>{t('finished.sessionNote')}</h2>
          <p className="note-text">{record.note}</p>
        </section>
      )}

      {adding && (
        <PrescriptionDialog
          title={t('finished.addExerciseTitle')}
          choices={state.catalog.filter((x) => !secondaryIds.includes(x.id))}
          saveLabel={t('common.add')}
          onSave={addExercise}
          onClose={() => setAdding(false)}
        />
      )}
      {confirmDialog}
    </>
  )
}

/**
 * An exercise planned for this session but moved to a later one: greyed out, with an arrow that is
 * yellow until it was done there and green after.
 */
function MovedEntry({ m, state, cycleIndex, planKey, onUndo }) {
  const target = state.cycles[cycleIndex].finished[m.to]
  const entry = target?.entries.find((e) => e.exerciseId === m.exerciseId && e.movedFrom === planKey)
  const done = !!entry && !entryNotDone(entry)
  return (
    <div className="unit-entry">
      <div className="moved-away">
        <h2>{m.name}</h2>
        {m.prescription && <Planned sets={m.prescription.sets} reps={m.prescription.reps} weight={m.prescription.weight} bodyweight={isBodyweight(state, m.exerciseId)} label={t('sets.plannedLabel')} />}
      </div>
      <p className={`small moved-state ${done ? 'moved-done' : 'moved'}`}>
        <span aria-label={t(`history.status.${done ? 'moved-done' : 'moved'}`)}>→</span> {t('session.movedAway', { session: sessionName(parseKey(m.to)) })}
        {onUndo && <> <button className="link inline" onClick={onUndo}>{t('session.undoMove')}</button></>}
      </p>
    </div>
  )
}

/** One exercise of a finished session (main lift or accessory work): prescription, then each set. `onOpen` makes the name a link. */
function Entry({ e, bodyweight, onOpen }) {
  const doneSets = bodyweight ? e.sets.map((s) => ({ ...s, w: 0 })) : e.sets // no weight shown for bodyweight exercises
  return (
    <div className="unit-entry">
      {/* The name leads to the exercise's history, when it is still in the catalog */}
      <h2>{onOpen ? <button className="link heading-link" onClick={onOpen}>{e.name}</button> : e.name}</h2>
      {e.movedFrom && <p className="muted small">{t('session.movedFrom', { session: sessionName(parseKey(e.movedFrom)) })}</p>}
      {e.prescription && <Planned sets={e.prescription.sets} reps={e.prescription.reps} weight={e.prescription.weight} perSet={e.prescription.perSet} bodyweight={bodyweight} label={t('sets.plannedLabel')} />}
      {e.sets.length === 0 ? (
        // Same row layout as the sets, with a red cross like the History tab
        <ol className="done-sets">
          <li className="muted is-summary">
            <span>{t('finished.noSets')}</span>
            <span className="not-done" aria-label={t('finished.notDone')}>
              ✗
            </span>
          </li>
        </ol>
      ) : (
        // Neighbouring sets done alike share a line, like the planned work: "3×5 @ 14 kg"
        <ol className="done-sets">
          {groupSets(doneSets).map(({ set: x, count }, i) => (
            <li key={i} className={`is-summary ${x.done ? 'is-done' : 'muted'}`}>
              <span>{count > 1 ? setsSummary(Array(count).fill(x)) : setText(x)}</span>
              <span className={x.done ? undefined : 'not-done'} aria-label={x.done ? t('finished.doneAria') : t('finished.notDone')}>
                {x.done ? '✓' : '✗'}
              </span>
            </li>
          ))}
        </ol>
      )}
      {e.note && <p className="note-text">{e.note}</p>}
    </div>
  )
}

/** The same card while editing: weight, reps and done per set, add/remove set, comment, remove. */
function EditEntry({ e, bodyweight, moves, onChange, onRemove }) {
  const p = e.prescription
  const setSet = (i, patch) => onChange((x) => (x.sets[i] = { ...x.sets[i], ...patch }))
  // A new set copies the last one (or the plan), not yet done
  const addSet = () =>
    onChange((x) => {
      const last = x.sets.at(-1)
      x.sets.push({ w: last?.w ?? p?.weight ?? null, r: last?.r ?? p?.reps ?? null, done: false })
    })
  return (
    <section className={`card ${e.retest ? 'highlight' : ''}`}>
      <h2>{e.name}</h2>
      {p && <Planned sets={p.sets} reps={p.reps} weight={p.weight} perSet={p.perSet} bodyweight={bodyweight} label={t('sets.plannedLabel')} />}
      {e.retest && <p className="small">{t('finished.retestNote')}</p>}
      {e.sets.length > 0 && (
        <div className={`sets-edit with-done ${bodyweight ? 'no-weight' : ''}`}>
          <span className="set-head">{t('sets.set')}</span>
          {!bodyweight && <span className="set-head">{unit()}</span>}
          <span className="set-head">{t('sets.reps')}</span>
          <span className="set-head">{t('common.done')}</span>
          {e.sets.map((x, i) => (
            <div key={i} className="sets-edit-row">
              <span className="set-no">{i + 1}</span>
              {!bodyweight && <NumInput value={x.w} placeholder={p?.weight} label={t('sets.weightOf', { n: i + 1 })} onChange={(w) => setSet(i, { w })} />}
              <NumInput value={x.r} placeholder={p?.reps} label={t('sets.repsOf', { n: i + 1 })} onChange={(r) => setSet(i, { r })} />
              <button
                className={`done-toggle ${x.done ? 'is-done' : ''}`}
                aria-pressed={x.done}
                aria-label={t('sets.doneOf', { n: i + 1 })}
                onClick={() => setSet(i, { done: !x.done })}
              >
                {x.done ? '✓' : '✗'}
              </button>
            </div>
          ))}
        </div>
      )}
      <div className="row">
        <button className="small-btn" disabled={!e.sets.length} onClick={() => onChange((x) => x.sets.pop())}>
          {t('sets.removeSet')}
        </button>
        <button className="small-btn" disabled={e.sets.length >= MAX_SETS} onClick={addSet}>
          {t('sets.addSet')}
        </button>
      </div>
      <Note label={t('common.addComment')} value={e.note} onChange={(text) => onChange((x) => (x.note = text))} />
      {moves.length > 0 && (
        <div className="row">
          {moves.map((m) => (
            <button className="small-btn" key={m.label} onClick={m.onMove}>
              {m.label}
            </button>
          ))}
        </div>
      )}
      <button className="link danger" onClick={onRemove}>
        {t('common.removeExercise')}
      </button>
    </section>
  )
}
