import NumInput from './NumInput'
import { fmt, unit } from '../format'
import { t } from '../i18n'

/**
 * The main-lift slots of a program, each an exercise from the catalog and its 1RM. `rows` is
 * [{ id, rm }] in slot order; id '' = empty slot (its sets are left out of the cycle). An
 * exercise can only be in one slot: options taken by another slot are disabled. `prefill(id)`
 * gives the 1RM suggested when a slot switches exercise. `factor` (the share of the 1RM the program
 * works from; null for programs without a training max) adds the resulting training max to each row.
 */
export default function MainLiftFields({ rows, catalog, onChange, prefill = () => null, factor = null }) {
  const setRow = (i, patch) => onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  const taken = (id, i) => rows.some((r, j) => j !== i && r.id === id)

  return (
    <div className="main-lifts">
      {/* A label above the numbers; a hidden unit and, with a training max, an empty cell keep it in line with the rows */}
      <div className="main-lift-row main-lift-head" aria-hidden="true">
        <span />
        <span className="weight-input">
          <span className="num-label">{t('settings.rm')}</span>
          <span className="ghost">{unit()}</span>
        </span>
        {factor != null && <span />}
      </div>
      {rows.map((r, i) => (
        <div className="main-lift-row" key={i}>
          <select
            aria-label={t('settings.mainLiftN', { n: i + 1 })}
            value={r.id}
            onChange={(e) => setRow(i, { id: e.target.value, rm: e.target.value ? prefill(e.target.value) : null })}
          >
            <option value="" />
            {catalog.map((ex) => (
              <option key={ex.id} value={ex.id} disabled={taken(ex.id, i)}>
                {ex.name}
              </option>
            ))}
          </select>
          <span className="weight-input">
            <NumInput
              value={r.rm}
              placeholder={r.id ? '0' : ''}
              label={t('settings.rmForLift', { n: i + 1 })}
              disabled={!r.id}
              onChange={(rm) => setRow(i, { rm })}
            />
            {unit()}
          </span>
          {factor != null && (
            <span className="training-max" aria-label={t('settings.trainingMax')}>
              → {fmt((r.rm ?? 0) * factor)} {unit()}
            </span>
          )}
        </div>
      ))}
    </div>
  )
}
