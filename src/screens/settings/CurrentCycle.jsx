import { useState } from 'react'
import GroupsSummary from '../../components/Groups'
import MainLiftFields from '../../components/MainLiftFields'
import ScreenHeader from '../../components/ScreenHeader'
import StartCycle from '../../components/StartCycle'
import useConfirm from '../../components/useConfirm'
import LiftTable from './LiftTable'
import { fmtDate } from '../../format'
import { heaviestWeight } from '../../history'
import { cycleAborted, cycleEnd, cycleStarted, isFinished, mainLiftsError, programName, programOf, sessionName, usesTrainingMax } from '../../plan'
import { abortCycle, activeSession } from '../../session'
import { currentCycle, update, updateCycle } from '../../store'
import { t } from '../../i18n'

/**
 * Settings → Current cycle: program and dates, progress, the main lifts (editable until the first
 * session is started), the accessory work, and aborting the cycle or starting the next one.
 */
export default function CurrentCycle({ state, onBack, onEditGroups }) {
  const cycle = currentCycle(state)
  const program = programOf(cycle)
  const doneCount = program.sessions.filter((p) => isFinished(cycle, p)).length
  const [draft, setDraft] = useState(null) // [{ id, rm }] per main-lift slot while editing; null = not editing
  const [rmError, setRmError] = useState('')
  const [newCycleOpen, setNewCycleOpen] = useState(false)
  const [confirmDialog, confirm] = useConfirm()

  function cancelRM() {
    setDraft(null)
    setRmError('')
  }
  function saveRM() {
    const error = mainLiftsError(draft)
    if (error) return setRmError(error)
    updateCycle((c) => {
      c.primaries = draft.map((r) => r.id || null)
      c.oneRM = Object.fromEntries(draft.filter((r) => r.id).map((r) => [r.id, r.rm]))
    })
    cancelRM()
  }
  async function abort() {
    const open = activeSession(cycle)
    const ok = await confirm({
      title: t('cycle.abortTitle'),
      message: open ? t('cycle.abortMessageOpen', { session: sessionName(open) }) : t('cycle.abortMessage'),
      confirmLabel: t('cycle.abort'),
      danger: true,
    })
    if (ok) update((d) => abortCycle(d, currentCycle(d)))
  }

  if (newCycleOpen) return <StartCycle state={state} onClose={() => setNewCycleOpen(false)} />

  return (
    <div className="screen">
      <ScreenHeader title={t('cycle.title')} backLabel={t('settings.back')} onBack={onBack} />
      <section className="card">
        <h3>{programName(program)}</h3>
        <div className="cycle-dates">
          <p className="muted small">
            {fmtDate(cycle.startDate)} – {fmtDate(cycleEnd(cycle))}
            {cycleAborted(cycle) && <><br />{t('cycle.aborted', { date: fmtDate(cycle.abortedAt) })}</>}
          </p>
          {/* Finished sessions of the cycle, as on Overview */}
          <div className="cycle-progress muted small">
            <div className="bar" role="progressbar" aria-label={t('cycle.sessionsDone')} aria-valuenow={doneCount} aria-valuemax={program.sessions.length}>
              <div style={{ width: `${(doneCount / program.sessions.length) * 100}%` }} />
            </div>
            <span>{doneCount}/{program.sessions.length}</span>
          </div>
        </div>

        {/* Until the first session is started, the start date can still be moved */}
        {!cycleStarted(cycle) && (
          <div className="row inline-field">
            <h3>
              <label htmlFor="start-date">{t('cycle.startDate')}</label>
            </h3>
            <input
              id="start-date"
              type="date"
              value={cycle.startDate}
              onChange={(e) => e.target.value && updateCycle((c) => void (c.startDate = e.target.value))}
            />
          </div>
        )}

        {/* Main lifts and 1RMs are fixed once the cycle has started: then just the table, no heading or pen */}
        {!cycleStarted(cycle) && (
          <div className="row subhead">
            <h3>{t('cycle.mainLifts')}</h3>
            {!draft && (
              <button
                className="sec-pen"
                aria-label={t('cycle.editMainLifts')}
                onClick={() => setDraft(cycle.primaries.map((id) => ({ id: id ?? '', rm: id ? (cycle.oneRM[id] ?? null) : null })))}
              >
                ✎
              </button>
            )}
          </div>
        )}

        {draft ? (
          <>
            <p className="warning small">{t('cycle.liftsWarning')}</p>
            <MainLiftFields
              factor={usesTrainingMax(program) ? program.maxFactor : null}
              rows={draft}
              catalog={state.catalog}
              prefill={(id) => heaviestWeight(state, id)}
              onChange={(rows) => {
                setRmError('')
                setDraft(rows)
              }}
            />
            <p className="muted small">{t('cycle.prefillHint')}</p>
            {rmError && <p className="error">{rmError}</p>}
            <div className="button-row end">
              <button onClick={cancelRM}>{t('common.cancel')}</button>
              <button className="primary" onClick={saveRM}>{t('common.save')}</button>
            </div>
          </>
        ) : (
          <LiftTable state={state} cycle={cycle} />
        )}

        <GroupsSummary state={state} onEdit={onEditGroups} />

        {!draft &&
          (cycleAborted(cycle) ? (
            <button
              className="new-cycle"
              onClick={() => {
                setNewCycleOpen(true)
                window.scrollTo(0, 0)
              }}
            >
              {t('cycle.startNew')}
            </button>
          ) : (
            <button className="new-cycle danger" onClick={abort}>
              {t('cycle.abort')}
            </button>
          ))}
      </section>
      {confirmDialog}
    </div>
  )
}
