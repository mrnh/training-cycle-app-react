import { useState } from 'react'
import MainLiftFields from './MainLiftFields'
import ProgramPicker from './ProgramPicker'
import ScreenHeader from './ScreenHeader'
import NumInput from './NumInput'
import Segmented from './Segmented'
import { todayIso, unit } from '../format'
import { addedWeight, mainLiftsError, startOptions, usesTrainingMax, programById, programName, sessionName, sessionsPerWeekText } from '../plan'
import { t } from '../i18n'

/**
 * Starting a cycle, in two steps: choose a program, then its options (if it has any), the start
 * date and the main lifts with their numbers (one row per lift the program uses). Used for the
 * first start and for every later cycle.
 *   title, chooseText  heading and text of the first step
 *   defaults           { programId, options } the program shown as chosen first
 *   liftsFor(program)  the lift rows to start from for a program (previous numbers, or empty)
 *   catalog, prefill   exercises to pick from; prefill(id) suggests a number for a picked lift
 *   openSession        a session still open, which starting finishes as it is (a warning)
 *   footer             extra content under the first step's button (the first start: restoring a backup)
 *   onBack             when given, the first step has a back arrow (later cycles)
 *   onStart({ startDate, oneRM, primaries, programId, options })
 */
export default function CycleSetup({ title, chooseText, defaults, liftsFor, catalog, prefill, openSession, onBack, onStart, footer }) {
  const [step, setStep] = useState('program') // 'program' | 'details'
  const [programId, setProgramId] = useState(defaults.programId)
  const [options, setOptions] = useState(() => startOptions(programById(defaults.programId), defaults.options)) // the program's options, e.g. training days
  const chosen = programById(programId)
  const program = chosen.variant(options) // the plan for those options
  const [startDate, setStartDate] = useState(todayIso())
  const [lifts, setLifts] = useState(() => liftsFor(programById(defaults.programId))) // [{ id, rm }] per main-lift slot
  const [error, setError] = useState('')

  const choose = (id) => {
    if (id !== programId) {
      setLifts(liftsFor(programById(id)))
      setOptions(startOptions(programById(id)))
    }
    setProgramId(id)
  }

  function start(e) {
    e.preventDefault()
    if (!startDate) return setError(t('newCycle.pickDate'))
    const liftError = mainLiftsError(lifts)
    if (liftError) return setError(liftError)
    const oneRM = Object.fromEntries(lifts.filter((l) => l.id).map((l) => [l.id, l.rm]))
    onStart({
      startDate,
      oneRM,
      primaries: lifts.map((l) => l.id || null),
      programId: program.id,
      options: Object.keys(chosen.options).length ? options : undefined,
    })
  }

  if (step === 'program')
    return (
      <div className="screen setup">
        {onBack ? <ScreenHeader title={title} onBack={onBack} /> : <h1>{title}</h1>}
        <p className="muted">{chooseText}</p>
        <ProgramPicker value={programId} onChange={choose} />
        <button className="primary" onClick={() => setStep('details')}>
          {t('setup.continue')}
        </button>
        {footer}
      </div>
    )

  // Same look as Settings > Preferences: the name on the left, the choice on the right
  // For the option hints: the weight added in weeks 2 and 3 (programs with `add` steps), and recommended ranges
  const added = (week) => program.weeks[week - 1]?.[0].primaries[0].add ?? 0
  const hintVars = (o) => ({
    w2: added(2),
    w3: added(3),
    unit: unit(),
    ...Object.fromEntries(Object.entries(o.hintVars ?? {}).map(([key, [low, high]]) => [key, `${addedWeight(low)}–${addedWeight(high)}`])),
  })
  const optionField = ([name, o]) => (
    <div className={o.below ? undefined : 'pref'} key={name}>
      {o.below && <p className="muted small">{t(`programs.${program.id}.optionHints.${name}`)}</p>}
      <div className="row unit-row">
        {!o.below && <h3>{t(`programs.${program.id}.options.${name}`)}</h3>}
        {o.input ? (
          <span className="weight-input">
            <NumInput value={options[name]} label={t(`programs.${program.id}.options.${name}`)} onChange={(v) => setOptions({ ...options, [name]: v })} />
            {unit()}
          </span>
        ) : (
          <Segmented
            label={t(`programs.${program.id}.options.${name}`)}
            options={o.values.map((v) => ({ id: String(v), label: t(`programs.${program.id}.optionValues.${name}.${v}`) }))}
            value={String(options[name])}
            onChange={(v) => setOptions({ ...options, [name]: o.values.find((x) => String(x) === v) })}
          />
        )}
      </div>
      {o.hint && !o.below && <p className="muted small">{t(`programs.${program.id}.optionHints.${name}`, hintVars(o))}</p>}
    </div>
  )

  return (
    <form className="screen setup" onSubmit={start}>
      <ScreenHeader title={programName(program)} onBack={() => setStep('program')} backLabel={t('setup.backToPrograms')} />
      <p className="muted">
        {t(`programs.${program.id}.intro`, { weeks: program.weekCount, perWeek: sessionsPerWeekText(program).text })}
      </p>
      {openSession && <p className="warning small">{t('newCycle.openWarning', { session: sessionName(openSession) })}</p>}

      <section className="card">
        {Object.entries(chosen.options).filter(([, o]) => !o.below).map(optionField)}
        <div className="pref">
          <label className="row unit-row inline-field">
            <h3>{t('newCycle.startDate')}</h3>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </label>
        </div>
      </section>

      <section className="card">
        <h3>{t('newCycle.lifts_rm')}</h3>
        <MainLiftFields
          factor={usesTrainingMax(program) ? program.maxFactor : null}
          rows={lifts}
          catalog={catalog}
          prefill={prefill}
          onChange={(rows) => {
            setError('')
            setLifts(rows)
          }}
        />
        {Object.entries(chosen.options).filter(([, o]) => o.below).map(optionField)}
      </section>

      {error && <p className="error">{error}</p>}
      <button className="primary" type="submit">
        {t('newCycle.start')}
      </button>
    </form>
  )
}
