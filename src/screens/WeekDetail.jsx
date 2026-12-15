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
            {rows.map((row) => (
              <tr key={row.id}>
                <th scope="row">{row.name}</th>
                {row.cells.map((cell, i) => (
                  <td key={i} className={cell.text ? undefined : 'none'}>
                    <span className={cell.out ? 'moved-away' : undefined}>{cell.text || '–'}</span>
                    {cell.out && (
                      <span className={`week-move ${cell.out.done ? 'moved-done' : 'moved'}`} aria-label={t(`history.status.${cell.out.done ? 'moved-done' : 'moved'}`)}>
                        → {cell.out.to}
                      </span>
                    )}
                    {cell.in && (
                      <span className="week-move" aria-label={t('plan.weekMovedFrom', { session: cell.in.from })}>
                        ← {cell.in.from}
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
