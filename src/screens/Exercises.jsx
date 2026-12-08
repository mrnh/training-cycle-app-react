import { useState } from 'react'
import { newId } from '../format'
import { update } from '../store'
import ExerciseHistory from './ExerciseHistory'
import ScreenHeader from '../components/ScreenHeader'
import Chevron from '../components/Chevron'
import Sheet from '../components/Sheet'
import { getLanguage, t } from '../i18n'
import { scrollToY } from '../scroll'

/**
 * The exercise catalog, a sub-screen of Settings (with a + that opens a dialog to add exercises). Main lifts and
 * accessory work are picked from it; tapping an exercise opens its history. History's "All
 * exercises" screen is the same list without the field.
 */
export default function Exercises({ state, onBack, title = t('exercises.catalog'), backLabel = t('exercises.backToSettings'), canAdd = true }) {
  // Exercise whose history screen is shown; leaving the tab resets it
  const [detail, setDetail] = useState(null)
  const [adding, setAdding] = useState(false)
  const show = (id) => {
    setDetail(id)
    scrollToY(0)
  }

  const ex = state.catalog.find((e) => e.id === detail)
  if (ex) return <ExerciseHistory state={state} ex={ex} backLabel={canAdd ? t('exercises.backToCatalog') : t('exercises.backToAll')} onBack={() => show(null)} />

  // A to Z, ignoring case and accents; numbers in names count by value
  const sorted = [...state.catalog].sort((x, y) => x.name.localeCompare(y.name, getLanguage(), { sensitivity: 'base', numeric: true }))

  return (
    <div className="screen">
      <ScreenHeader
        title={title}
        backLabel={backLabel}
        onBack={onBack}
        right={canAdd && <button type="button" className="icon" aria-label={t('exercises.add')} onClick={() => setAdding(true)}>+</button>}
      />
      <div className="card list">
        {sorted.map((e) => (
          <div key={e.id}>
            <button className="list-row" onClick={() => show(e.id)}>
              <span>{e.name}</span>
              <Chevron size={18} />
            </button>
          </div>
        ))}
      </div>
      {adding && <AddDialog onClose={() => setAdding(false)} />}
    </div>
  )
}

function AddDialog({ onClose }) {
  const [name, setName] = useState('')
  const [bodyweight, setBodyweight] = useState(false)
  function save() {
    const n = name.trim()
    if (!n) return
    update((d) => void d.catalog.push({ id: newId(), name: n, ...(bodyweight && { bodyweight: true }) }))
    onClose()
  }
  return (
    <Sheet onClose={onClose} onSubmit={save} focusInput>
      <h2>{t('exercises.new')}</h2>
      <label className="field">
        <span>{t('exercises.name')}</span>
        <input value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="check-row">
        <input type="checkbox" checked={bodyweight} onChange={(e) => setBodyweight(e.target.checked)} />
        <span>{t('exercises.bodyweight')}</span>
      </label>
      <div className="button-row end">
        <button type="button" onClick={onClose}>{t('common.cancel')}</button>
        <button type="submit" className="primary" disabled={!name.trim()}>{t('common.add')}</button>
      </div>
    </Sheet>
  )
}
