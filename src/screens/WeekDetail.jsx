import ScreenHeader from '../components/ScreenHeader'
import { weekRange } from '../plan'
import { weekTable } from '../weekTable'
import { t } from '../i18n'

/**
 * One week of the cycle, opened from its name on the Overview: a table with the exercises the
 * week plans down the left and a column per session, showing the planned sets (no weights).
 */
export default function WeekDetail({ state, cycle, week, onBack }) {
  const { days, rows } = weekTable(state, cycle, week)
  return (
    <div className="screen">
      <ScreenHeader title={t('plan.week', { n: week })} subtitle={weekRange(cycle, week)} backLabel={t('plan.backToOverview')} onBack={onBack} />
      <div className="card week-table-card">
        <table className="week-table">
          <thead>
            <tr>
              <th>{t('plan.weekExercise')}</th>
              {days.map((plan) => (
                <th key={plan.key}>{week}.{plan.session}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => [
              // Main lifts and accessory work each start under a small heading
              row.kind !== rows[r - 1]?.kind && (
                <tr key={`${row.kind}-heading`} className="section-label">
                  <th colSpan={days.length + 1}>{t(row.kind === 'main' ? 'plan.weekMain' : 'plan.weekAccessory')}</th>
                </tr>
              ),
              <tr key={row.id}>
                <th scope="row">{row.name}</th>
                {row.cells.map((cell, i) => {
                  const a = cell.arrow
                  const status = a?.done ? 'moved-done' : 'moved' // arrow: yellow until done in the session it was moved to, then green
                  const label = a?.kind === 'out' ? t(`history.status.${status}`) : a ? t('plan.weekMovedFrom', { session: a.from }) : undefined
                  return (
                    <td key={i} className={`${a ? status : ''} ${a?.kind === 'out' ? 'faded' : ''}`}>
                      {/* A moved exercise: the arrow reaches back to its day (one or two columns), or points out of / into the week */}
                      {a?.kind === 'from' && <span className="week-arrow" style={{ '--span': a.span }} aria-label={label} />}
                      {a?.kind === 'in' && <span className="week-glyph" aria-label={label}>→</span>}
                      {cell.text ? <span className={`week-text${cell.status ? ` ${cell.status}` : ''}`}>{cell.text}</span> : a?.kind !== 'gone' && <span className="none">–</span>}
                      {a?.kind === 'out' && <span className="week-glyph" aria-label={label}>→</span>}
                    </td>
                  )
                })}
              </tr>,
            ])}
          </tbody>
        </table>
      </div>
    </div>
  )
}
