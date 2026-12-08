import { useState } from 'react'
import { GroupsEditor } from '../components/Groups'
import AnchorIcon from '../components/AnchorIcon'
import Chevron from '../components/Chevron'
import Exercises from './Exercises'
import Appearance from './settings/Appearance'
import CurrentCycle from './settings/CurrentCycle'
import DataBackup from './settings/DataBackup'
import LiftTable from './settings/LiftTable'
import Preferences from './settings/Preferences'
import { fmtDate } from '../format'
import { cycleAborted, cycleRange, programName, programOf, sessionsPerWeekText } from '../plan'
import { currentCycle } from '../store'
import { t } from '../i18n'
import { scrollToY } from '../scroll'

/**
 * The Settings tab: an overview of the current cycle and a card for each subscreen. Each subscreen
 * is its own component (screens/settings/) with its own state, shown instead of the overview.
 */
export default function Settings({ state }) {
  const cycle = currentCycle(state)
  const program = programOf(cycle)
  const perWeek = sessionsPerWeekText(program)
  const [subScreen, setSubScreen] = useState(null) // 'cycle' | 'groups' | 'exercises' | 'data' | 'appearance' | 'preferences' | null
  const show = (screen) => {
    setSubScreen(screen)
    scrollToY(0)
  }
  const back = () => show(null)

  if (subScreen === 'cycle') return <CurrentCycle state={state} onBack={back} onEditGroups={() => show('groups')} />
  if (subScreen === 'groups') return <GroupsEditor state={state} onBack={() => show('cycle')} />
  if (subScreen === 'exercises') return <Exercises state={state} onBack={back} />
  if (subScreen === 'preferences') return <Preferences onBack={back} />
  if (subScreen === 'appearance') return <Appearance state={state} onBack={back} />
  if (subScreen === 'data') return <DataBackup state={state} onBack={back} />

  return (
    <div className="screen">
      <h1>{t('settings.title')}</h1>

      {/* Read-only overview; tapping anywhere on the card opens the Current cycle screen to edit it */}
      <section className="card nav-section">
        <h2 className="nav-head">
          <button onClick={() => show('cycle')}>
            {t('cycle.title')}
            <span className="nav-head-end">
              <span className="muted small">{cycleRange(cycle)}</span>
              <Chevron />
            </span>
          </button>
        </h2>
        {/* Which program the cycle follows, and its shape */}
        <p className="cycle-program muted small">
          {programName(program)}
          <br />
          {t('cycle.weeks', { count: program.weekCount })} · {t('cycle.perWeek', { count: perWeek.count, value: perWeek.text })}
          {cycleAborted(cycle) && <><br />{t('cycle.aborted', { date: fmtDate(cycle.abortedAt) })}</>}
        </p>
        {/* Start = the number the cycle is built on, → Goal = the re-test single (programs with a re-test) */}
        <LiftTable state={state} cycle={cycle} />
      </section>

      <NavCard title={t('settings.catalog')} onClick={() => show('exercises')} />
      <NavCard title={t('settings.data')} onClick={() => show('data')} />
      <NavCard title={t('settings.appearance')} onClick={() => show('appearance')} />
      <NavCard title={t('settings.preferences')} onClick={() => show('preferences')} />

      <p className="muted small center">{t('settings.version', { version: __APP_VERSION__ })}</p>
      <p className="muted small built-in">
        {t('settings.builtIn')}
        <AnchorIcon />
      </p>
    </div>
  )
}

/** A card that opens another screen: tappable as a whole, with a chevron on the right. */
function NavCard({ title, onClick }) {
  return (
    <button className="card nav-card" onClick={onClick}>
      <span className="nav-card-text">
        <span className="nav-card-title">{title}</span>
      </span>
      <Chevron />
    </button>
  )
}
