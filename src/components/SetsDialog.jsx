import { useState } from 'react'
import NumInput from './NumInput'
import Sheet from './Sheet'
import { MAX_SETS } from '../exercises'
import { adaptFields, adaptSets } from '../setsEdit'
import { unit } from '../format'
import { t } from '../i18n'

/**
 * Edit weight and reps of all sets of a secondary exercise at once, and add or remove sets.
 * `rows` are the logged values ({ w, r }, null = not entered); `hints` are what an empty field
 * stands for (the prescription). Nothing is saved until "Save". With `onRemove` (exercises added
 * for this session only) it also offers removing the exercise; `done` flags the sets already ticked, which "apply to all sets" leaves alone; `moves` ([{ label, onMove }]) offer moving it to a later session. A `bodyweight` exercise has no weight column.
 */
export default function SetsDialog({ title, planned, rows, hints, done = [], bodyweight = false, onSave, onRemove, moves = [], onClose }) {
  const [draft, setDraft] = useState(rows)

  const setRow = (i, patch) => setDraft(draft.map((x, j) => (j === i ? { ...x, ...patch } : x)))
  const hint = (i) => hints[i] ?? hints.at(-1) ?? {}

  // After changing set 1's weight or reps: a button to give that to all the other sets (not done)
  const adapt = adaptFields(rows, draft, done)
  const adaptText = adapt.map((f) => (f === 'w' ? `${draft[0].w} ${unit()}` : t('sets.repsCount', { count: draft[0].r }))).join(' × ')

  function save() {
    onSave(draft)
    onClose()
  }

  return (
    <Sheet onClose={onClose} onSubmit={save}>
      <div className="sheet-title">
        <h2>{title}</h2>
        {adapt.length > 0 && (
          <button type="button" className="small-btn" onClick={() => setDraft(adaptSets(draft, adapt, done))}>
            {t('sets.applyToAll', { text: adaptText })}
          </button>
        )}
      </div>
      {planned && <p className="muted small">{t('sets.planned', { text: planned })}</p>}
      <div className={`sets-edit ${bodyweight ? 'no-weight' : ''}`}>
        <span className="set-head">{t('sets.set')}</span>
        {!bodyweight && <span className="set-head">{unit()}</span>}
        <span className="set-head">{t('sets.reps')}</span>
        {draft.map((x, i) => (
          <div key={i} className="sets-edit-row">
            <span className="set-no">{i + 1}</span>
            {!bodyweight && <NumInput value={x.w} placeholder={hint(i).w} label={t('sets.weightOf', { n: i + 1 })} onChange={(w) => setRow(i, { w })} />}
            <NumInput value={x.r} placeholder={hint(i).r} label={t('sets.repsOf', { n: i + 1 })} onChange={(r) => setRow(i, { r })} />
          </div>
        ))}
      </div>
      <div className="row">
        <button type="button" className="small-btn" disabled={draft.length <= 1} onClick={() => setDraft(draft.slice(0, -1))}>
          {t('sets.removeSet')}
        </button>
        <button type="button" className="small-btn" disabled={draft.length >= MAX_SETS} onClick={() => setDraft([...draft, { w: null, r: null }])}>
          {t('sets.addSet')}
        </button>
      </div>
      {moves.length > 0 && (
        <div className="button-row end">
          {moves.map((m) => (
            <button type="button" className="small-btn" key={m.label} onClick={m.onMove}>
              {m.label}
            </button>
          ))}
        </div>
      )}
      <div className="button-row end">
        {onRemove && (
          <button type="button" className="remove-exercise" onClick={onRemove}>
            {t('common.removeExercise')}
          </button>
        )}
        <button type="button" onClick={onClose}>{t('common.cancel')}</button>
        <button type="submit" className="primary">{t('common.save')}</button>
      </div>
    </Sheet>
  )
}
