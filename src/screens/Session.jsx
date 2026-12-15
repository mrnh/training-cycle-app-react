import { useState } from 'react'
import BackupReminder from '../components/BackupReminder'
import FinishDialog from '../components/FinishDialog'
import FinishedWorkout from '../components/FinishedSession'
import { PrescriptionDialog } from '../components/Groups'
import Note from '../components/Note'
import Planned from '../components/Planned'
import RestTimer from '../components/RestTimer'
import SetsCard from '../components/SetsCard'
import useConfirm from '../components/useConfirm'
import { groupEntry, isBodyweight, isExtra, movedFrom, restOf, sessionEntry, exerciseName } from '../exercises'
import { finishedDate, todayIso } from '../format'
import { exerciseHistory, setsSummary } from '../history'
import { moveExercise, moveTargets, movedOut, undoMove } from '../moves'
import { sessionName, liftOf, mainLifts, parseKey, sessionPlan, sessionsOf, mainPrescription, isUnplannedKey, unplannedPlan } from '../plan'
import { activeSession, cancelSession, removeExtra, draftSecondaries, draftSlots, finishSession, secondaryKey, setKey, startSession, unfinishedBefore, untickedSets } from '../session'
import { currentCycle, update, updateCycle } from '../store'
import ScreenHeader from '../components/ScreenHeader'
import SessionTimer from '../components/SessionTimer'
import ExerciseHistory from './ExerciseHistory'
import useScreenStack from '../useScreenStack'
import { t } from '../i18n'

const setLog = (key, patch) =>
  updateCycle((c) => {
    c.logs[key] = { ...c.logs[key], ...patch }
  })
/** The exercise the open session is at (its card key). */
const setCurrent = (card) =>
  updateCycle((c) => {
    if (c.active) c.active.current = card
  })
const setNote = (key, text) =>
  updateCycle((c) => {
    c.notes[key] = text
  })

export default function Session({ state, sessionKey, onBack, onStartExtra }) {
  const cycle = currentCycle(state)
  const plan = isUnplannedKey(sessionKey) ? unplannedPlan(sessionKey) : sessionPlan(cycle, parseKey(sessionKey).week, parseKey(sessionKey).session)
  const record = cycle.finished[plan.key]
  const active = activeSession(cycle)
  const isOpen = active?.key === plan.key
  const canStart = !record && !isOpen
  const skipped = canStart && !plan.unplanned && unfinishedBefore(cycle, plan).length > 0
  const [dialog, setDialog] = useState(null) // 'finish' | 'start'
  // An exercise name in a finished workout or in a session not started yet opens that exercise (as in the catalog) on top
  const { top: exerciseOpen, open: openExercise, back: closeExercise } = useScreenStack()
  const unticked = (p) => untickedSets(cycle, p).map((u) => ({ ...u, name: exerciseName(state, u.id) }))
  const finish = () =>
    update((d) => {
      finishSession(d, currentCycle(d), plan, todayIso())
    })
  const start = () =>
    update((d) => {
      startSession(d, currentCycle(d), plan)
    })
  const [confirmDialog, confirm] = useConfirm()
  const cancel = async () => {
    const ok = await confirm({
      title: t('session.cancelTitle'),
      message: t('session.cancelMessage'),
      confirmLabel: t('session.cancelConfirm'),
      cancelLabel: t('session.cancelKeep'),
      danger: true,
    })
    if (ok) update((d) => cancelSession(currentCycle(d), plan))
  }
  // Starting finishes an open session first, so that needs a confirmation
  const onStart = () => (active ? setDialog('start') : start())

  const shownExercise = !isOpen && exerciseOpen && state.catalog.find((x) => x.id === exerciseOpen.exerciseId)
  if (shownExercise) return <ExerciseHistory state={state} ex={shownExercise} backLabel={t('history.backToWorkout')} onBack={closeExercise} />

  return (
    <div className="screen">
      {/* Back to the screen this session was opened from (none when opened from the tab bar) */}
      <ScreenHeader title={sessionName(plan)} subtitle={record ? finishedDate(record) : null} right={isOpen && <SessionTimer since={cycle.active.startedAt} />} onBack={onBack} />

      {record ? (
        <>
          {/* Right after finishing: a reminder, when the setting is "after every session" or one is due */}
          <BackupReminder state={state} />
          <FinishedWorkout state={state} cycleIndex={state.cycles.length - 1} planKey={plan.key} onOpenExercise={(exerciseId) => openExercise({ screen: 'exercise', exerciseId })} />
        </>
      ) : (
        <>
          {canStart && (
            <div className="card start-card">
              {skipped && <p className="warning small">{t('session.unfinishedBefore')}</p>}
              {active && <p className="small">{t('session.openWarning', { session: sessionName(active) })}</p>}
              <button className="primary" onClick={onStart}>{t('session.start')}</button>
              {/* A workout outside the program; not while another session is open */}
              {!active && <button className="small-btn" onClick={onStartExtra}>{t('session.startExtra')}</button>}
            </div>
          )}
          <Draft state={state} cycle={cycle} plan={plan} open={isOpen} onOpenExercise={(exerciseId) => openExercise({ screen: 'exercise', exerciseId })} onFinish={() => setDialog('finish')} onCancel={cancel} />
        </>
      )}
      {confirmDialog}
      {dialog === 'finish' && (
        <FinishDialog unticked={unticked(plan)} onConfirm={finish} onClose={() => setDialog(null)} />
      )}
      {dialog === 'start' && (
        <FinishDialog
          heading={t('session.startHeading')}
          message={t('session.startMessage', { open: sessionName(active), next: sessionName(plan) })}
          confirmLabel={t('session.startConfirm')}
          unticked={unticked(active)}
          onConfirm={start}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  )
}

/**
 * The open session: every change is saved to the device straight away (the draft).
 * An unfinished session that isn't open is shown the same way as a preview, with all controls
 * disabled, above a "Start session" button.
 */
function Draft({ state, cycle, plan, open, onOpenExercise, onFinish, onCancel }) {
  const secondaries = draftSecondaries(state, cycle, plan)
  const slots = draftSlots(state, cycle, plan)
  const [adding, setAdding] = useState(false)
  // Any catalog exercise not already among this session's accessory work
  const choices = state.catalog.filter((e) => !slots.some((s) => s.id === e.id))
  // An extra session starts an exercise from what was done last time: its sets, and the reps and weight of the last one
  const lastTime = (id) => {
    const last = exerciseHistory(state, id).at(-1)
    const top = last?.sets.at(-1)
    return top && { sets: last.sets.length, reps: top.r ?? 1, weight: top.w ?? 0 }
  }
  const addExtra = ({ id, ...pres }) =>
    updateCycle((c) => {
      c.extras ??= {}
      c.extras[plan.key] = [...(c.extras[plan.key] ?? []), { id, ...pres }]
    })
  // In an open session one exercise is the current one (kept in the draft; the first until moved on),
  // the others are greyed out, and it shows the reps of the set to do next. Tapping a greyed card, or "Next exercise", moves it.
  const mains = mainLifts(cycle, plan)
  const cardKeys = [...mains.map((p) => `${plan.key}:${liftOf(cycle, p)}`), ...secondaries.map((id) => `${plan.key}:${secondaryKey(id)}`)]
  const current = open && cardKeys.length > 0 ? (cardKeys.includes(cycle.active.current) ? cycle.active.current : cardKeys[0]) : null
  const track = (key) =>
    current && {
      focus: key === current ? 'current' : 'dimmed',
      onFocus: () => setCurrent(key),
      onNext: key === current && cardKeys[cardKeys.indexOf(key) + 1] ? () => setCurrent(cardKeys[cardKeys.indexOf(key) + 1]) : undefined,
    }
  return (
    <>
      {!open && <Preview state={state} cycle={cycle} plan={plan} slots={slots} onOpenExercise={onOpenExercise} />}
      {open && <fieldset className="draft">
        {mains.map((p) => (
          <PrimaryBlock key={p.slot} state={state} cycle={cycle} plan={plan} p={p} open={open} track={track(`${plan.key}:${liftOf(cycle, p)}`)} />
        ))}

        {slots.map(({ id, away }) =>
          away ? (
            <MovedAway key={id} state={state} cycle={cycle} plan={plan} id={id} />
          ) : (
            <SecondaryBlock key={id} state={state} cycle={cycle} plan={plan} id={id} open={open} track={track(`${plan.key}:${secondaryKey(id)}`)} />
          ),
        )}
        {slots.length === 0 && !plan.unplanned && (
          <p className="muted small center">{t('session.noAccessory', { group: plan.group })}</p>
        )}
      </fieldset>}

        {/* Outside the fieldset, so exercises can be added before the session is started too */}
        <button className="add-exercise" onClick={() => setAdding(true)}>
          {t('session.addExercise')}
        </button>
        {adding && (
          <PrescriptionDialog
            title={t('session.addExerciseTitle')}
            choices={choices}
            saveLabel={t('common.add')}
            onSave={addExtra}
            suggest={plan.unplanned ? lastTime : undefined}
            onClose={() => setAdding(false)}
          />
        )}

        {open && (
          <fieldset className="draft">
            <section className="card">
              <h2>{t('session.sessionNote')}</h2>
              <Note label={t('session.addSessionNote')} value={cycle.notes[plan.key]} onChange={(text) => setNote(plan.key, text)} />
            </section>

            <div className="finish-row">
              <button className="small-btn" onClick={onCancel}>
                {t('session.cancel')}
              </button>
              <button className="primary finish" onClick={onFinish}>
                {t('session.finish.button')}
              </button>
            </div>
          </fieldset>
        )}
    </>
  )
}

/** A main lift: prescribed by the program (sets × reps at a % of the 1RM). */
function PrimaryBlock({ state, cycle, plan, p, open, track }) {
  const lift = liftOf(cycle, p)
  return (
    <ExerciseCard
      cycle={cycle}
      plan={plan}
      entry={lift}
      name={exerciseName(state, lift)}
      pres={mainPrescription(cycle, p)}
      bodyweight={isBodyweight(state, lift)}
      open={open}
      track={track}
      highlight={p.retest}
      hint={p.retest && t('session.retestHint')}
    />
  )
}

/** The latest earlier time an accessory exercise was done: in an extra session of any kind, else as accessory work; extra sessions done before count too. */
function lastTimeOf(state, cycle, plan, id) {
  const cycleIdx = state.cycles.length - 1
  const order = plan.unplanned ? Infinity : sessionsOf(cycle).findIndex((s) => s.key === plan.key)
  return exerciseHistory(state, id, plan.unplanned ? undefined : 'secondary')
    .filter((h) => h.cycle < cycleIdx || (h.cycle === cycleIdx && (h.order < order || h.unplanned)))
    .reduce((a, h) => (!a || (h.date ?? '') >= (a.date ?? '') ? h : a), null)
}

/**
 * A session not started yet, as a compact list like a finished one in the History: one card with each
 * exercise's name (a link to the exercise) and planned work, no set toggles and no last-time line. Exercises added to this session can be removed.
 */
function Preview({ state, cycle, plan, slots, onOpenExercise }) {
  const [confirmDialog, confirm] = useConfirm()
  const remove = async (id) => {
    const ok = await confirm({
      title: t('session.removeTitle', { name: exerciseName(state, id) }),
      message: t('session.removeMessage'),
      confirmLabel: t('common.remove'),
      danger: true,
    })
    if (ok) updateCycle((c) => removeExtra(c, plan, id))
  }
  const mains = mainLifts(cycle, plan)
  // The name leads to the exercise, like in the catalog
  const title = (id) => <h2><button className="link heading-link" onClick={() => onOpenExercise(id)}>{exerciseName(state, id)}</button></h2>
  if (!mains.length && !slots.length)
    return plan.unplanned ? null : <p className="muted small center">{t('session.noAccessory', { group: plan.group })}</p>
  return (
    <section className="card session-unit">
      {mains.map((p) => {
        const lift = liftOf(cycle, p)
        return (
          <div className="unit-entry" key={p.slot}>
            {title(lift)}
            <Planned {...mainPrescription(cycle, p)} bodyweight={isBodyweight(state, lift)} />
            {p.retest && <p className="small">{t('session.retestHint')}</p>}
          </div>
        )
      })}
      {slots.map(({ id, away }) => {
        if (away) return <MovedAway key={id} state={state} cycle={cycle} plan={plan} id={id} compact />
        const pres = sessionEntry(state, cycle, plan, id)
        return (
          <div className="unit-entry" key={id}>
            {title(id)}
            {pres && <Planned sets={pres.sets} reps={pres.reps} weight={pres.weight} bodyweight={isBodyweight(state, id)} />}
            {movedFrom(cycle, plan, id) && <p className="muted small">{t('session.movedFrom', { session: sessionName(parseKey(movedFrom(cycle, plan, id))) })}</p>}
            {isExtra(cycle, plan, id) && <button className="link danger" onClick={() => remove(id)}>{t('common.removeExercise')}</button>}
          </div>
        )
      })}
      {confirmDialog}
    </section>
  )
}

/** An exercise moved to a later session: stays where it was planned, greyed out, with the way back. */
function MovedAway({ state, cycle, plan, id, compact }) {
  const move = movedOut(cycle, plan).find((m) => m.id === id)
  const pres = groupEntry(state, cycle, plan.group, id)
  const body = (
    <>
      <h2>{exerciseName(state, id)}</h2>
      {pres && <Planned sets={pres.sets} reps={pres.reps} weight={pres.weight} bodyweight={isBodyweight(state, id)} />}
      <p className="small">
        {t('session.movedAway', { session: sessionName(parseKey(move.to)) })}{' '}
        <button className="link inline" onClick={() => updateCycle((c) => undoMove(c, id, move.from))}>{t('session.undoMove')}</button>
      </p>
    </>
  )
  return compact ? <div className="unit-entry moved-away">{body}</div> : <section className="card moved-away">{body}</section>
}

/** Accessory work: prescribed by the group (or when added), with last time for reference. */
function SecondaryBlock({ state, cycle, plan, id, open, track }) {
  const last = lastTimeOf(state, cycle, plan, id)
  const pres = sessionEntry(state, cycle, plan, id)
  const name = exerciseName(state, id)
  const from = movedFrom(cycle, plan, id)
  // Added to this session (not part of the group): the sets dialog can remove it, also before the session is started
  const [confirmDialog, confirm] = useConfirm()
  const remove = async () => {
    const ok = await confirm({
      title: t('session.removeTitle', { name }),
      message: t('session.removeMessage'),
      confirmLabel: t('common.remove'),
      danger: true,
    })
    if (ok) updateCycle((c) => removeExtra(c, plan, id))
  }
  return (
    <>
      <ExerciseCard
        cycle={cycle}
        plan={plan}
        entry={secondaryKey(id)}
        name={name}
        pres={pres}
        bodyweight={isBodyweight(state, id)}
        last={last}
        lastLine={last ? t('session.lastTime', { session: sessionName(last), summary: setsSummary(last.sets) }) : t('session.firstTime')}
        open={open}
        track={track}
        onRemove={isExtra(cycle, plan, id) ? remove : undefined}
        hint={from && t('session.movedFrom', { session: sessionName(parseKey(from)) })}
        moves={moveTargets(state, cycle, plan, id).map((target) => ({
          label: t('session.moveTo', { session: sessionName(target) }),
          onMove: () => updateCycle((c) => moveExercise(c, plan, id, target.key)),
        }))}
      />
      {confirmDialog}
    </>
  )
}

/**
 * One exercise card of the session (see SetsCard), backed by the draft: every change is saved
 * to the device straight away. `entry` is the exercise's part of the log keys (liftId or +id).
 */
function ExerciseCard({ cycle, plan, entry, name, pres, bodyweight, last, lastLine, open, track, highlight, hint, onRemove, moves }) {
  const countKey = `${plan.key}:${entry}`
  const count = cycle.setCounts[countKey] ?? pres?.sets ?? Math.max(last?.sets.length ?? 3, 1)
  const keys = Array.from({ length: count }, (_, i) => setKey(plan.key, entry, i))
  // What an empty set stands for: the prescription, else last time's set
  const hints = keys.map((_, i) =>
    pres ? (pres.perSet ? (pres.perSet[i] ?? pres.perSet.at(-1)) : { w: pres.weight, r: pres.reps }) : (last?.sets[i] ?? last?.sets.at(-1) ?? {}),
  )
  const sets = keys.map((k) => ({ w: cycle.logs[k]?.w ?? null, r: cycle.logs[k]?.r ?? null, done: !!cycle.logs[k]?.done }))
  // Save from the dialog: new set count, weight and reps per set (ticks stay)
  const saveSets = (rows) =>
    updateCycle((c) => {
      for (let i = rows.length; i < count; i++) delete c.logs[setKey(plan.key, entry, i)]
      rows.forEach((x, i) => {
        const k = setKey(plan.key, entry, i)
        c.logs[k] = { ...c.logs[k], w: x.w, r: x.r }
      })
      c.setCounts[countKey] = rows.length
    })
  const rest = restOf(cycle, countKey, pres?.rest)

  return (
    <SetsCard
      name={name}
      pres={pres}
      bodyweight={bodyweight}
      lastLine={lastLine}
      highlight={highlight}
      hint={hint}
      focus={track?.focus}
      onFocus={track?.onFocus}
      sets={sets}
      hints={hints}
      editable={open || !!onRemove}
      locked={!open}
      comment={cycle.notes[countKey]}
      onComment={(text) => setNote(countKey, text)}
      rest={rest}
      onRest={(v) =>
        updateCycle((c) => {
          c.rest ??= {}
          c.rest[countKey] = v
        })
      }
      onToggle={(i, shown) => setLog(keys[i], { ...shown, done: !sets[i].done })}
      onSaveSets={saveSets}
      onRemove={onRemove}
      moves={moves}
    >
      {open && <RestTimer cycle={cycle} card={countKey} sets={count} defaultRest={pres?.rest} allDone={sets.every((s) => s.done)} onNext={track?.onNext} />}
    </SetsCard>
  )
}
