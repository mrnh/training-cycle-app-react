import { useState } from 'react'
import { newId } from '../format'
import { groupList } from '../exercises'
import { programOf } from '../plan'
import { currentCycle, update } from '../store'
import ExerciseHistory from './ExerciseHistory'
import ScreenHeader from '../components/ScreenHeader'
import Chevron from '../components/Chevron'
import { getLanguage, t } from '../i18n'

/**
 * The exercise catalog, a sub-screen of Settings (with a field to add exercises). Main lifts and
 * accessory work are picked from it; tapping an exercise opens its history. History's "All
 * exercises" screen is the same list without the field.
 */
export default function Exercises({ state, onBack, title = t('exercises.catalog'), backLabel = t('exercises.backToSettings'), canAdd = true }) {
  // Exercise whose history screen is shown; leaving the tab resets it
  const [detail, setDetail] = useState(null)
  const show = (id) => {
    setDetail(id)
    window.scrollTo(0, 0)
  }

  const ex = state.catalog.find((e) => e.id === detail)
  if (ex) return <ExerciseHistory state={state} ex={ex} backLabel={canAdd ? t('exercises.backToCatalog') : t('exercises.backToAll')} onBack={() => show(null)} />

  // How the current program uses an exercise: as a main lift, and in which accessory groups
  const cycle = currentCycle(state)
  const program = programOf(cycle)
  const MAIN = { key: 'main', color: 'var(--accent)', label: t('exercises.legendMain') }
  const groupRole = (g) => ({ key: g, color: `var(--group-${g.toLowerCase()})`, label: t('exercises.legendAccessory', { group: g }) })
  const roles = (id) => [
    ...(cycle.primaries.includes(id) ? [MAIN] : []),
    ...program.groups.filter((g) => groupList(state, program, g).some((x) => x.id === id)).map(groupRole),
  ]
  // The legend explains the dots that occur
  const legend = [
    ...(state.catalog.some((e) => cycle.primaries.includes(e.id)) ? [MAIN] : []),
    ...program.groups.filter((g) => groupList(state, program, g).some((x) => state.catalog.some((e) => e.id === x.id))).map(groupRole),
  ]

  // A to Z, ignoring case and accents; numbers in names count by value
  const sorted = [...state.catalog].sort((x, y) => x.name.localeCompare(y.name, getLanguage(), { sensitivity: 'base', numeric: true }))

  return (
    <div className="screen">
      <ScreenHeader title={title} backLabel={backLabel} onBack={onBack} />
      {canAdd && <AddExercise />}
      <div className="card list">
        {sorted.map((e) => (
          <div key={e.id}>
            <button className="list-row" onClick={() => show(e.id)}>
              <span>{e.name}</span>
              <span className="role-dots">
                {roles(e.id).map((r) => (
                  <i key={r.key} className="role-dot" style={{ background: r.color }} role="img" aria-label={r.label} />
                ))}
              </span>
              <Chevron size={18} />
            </button>
          </div>
        ))}
      </div>
      {legend.length > 0 && (
        <p className="legend muted small">
          {legend.map((r) => (
            <span key={r.key}><i className="role-dot" style={{ background: r.color }} aria-hidden="true" />{r.label}</span>
          ))}
        </p>
      )}
    </div>
  )
}

function AddExercise() {
  const [name, setName] = useState('')
  function add(e) {
    e.preventDefault()
    const n = name.trim()
    if (!n) return
    update((d) => void d.catalog.push({ id: newId(), name: n }))
    setName('')
  }
  return (
    <form className="add-row" onSubmit={add}>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('exercises.new')} aria-label={t('exercises.name')} />
      <button className="primary" type="submit">{t('common.add')}</button>
    </form>
  )
}
