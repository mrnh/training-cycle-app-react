import ScreenHeader from '../components/ScreenHeader'
import { weekRange } from '../plan'
import { weekTable } from '../weekTable'
import { t } from '../i18n'

/**
 * One week of the cycle, opened from its name on the Overview: a table of the main lifts and one of
 * the accessory work, each with the exercises down the left and a column per session, showing the
 * planned sets (no weights).
 */
export default function WeekDetail({ state, cycle, week, onBack }) {
  const { days, rows } = weekTable(state, cycle, week)
  const card = (kind, title) => {
    const own = rows.filter((r) => r.kind === kind)
    return own.length > 0 && <WeekTableCard title={t(title)} week={week} days={days} rows={own} />
  }
  return (
    <div className="screen">
      <ScreenHeader title={t('plan.week', { n: week })} subtitle={weekRange(cycle, week)} backLabel={t('plan.backToOverview')} onBack={onBack} />
      {/* Main lifts and accessory work are a card each, with the same column headings */}
      {card('main', 'plan.weekMain')}
      {card('accessory', 'plan.weekAccessory')}
    </div>
  )
}

function WeekTableCard({ title, week, days, rows }) {
  return (
    <div className="card week-table-card">
      <table className="week-table">
        <thead>
          <tr>
            <th>{title}</th>
            {days.map((plan) => (
              <th key={plan.key}>{week}.{plan.session}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row">{row.name}</th>
              {row.cells.map((cell, i) => {
                const a = cell.arrow
                // The arrow is plain until the exercise was started where it went, then takes its colour (green done, yellow partly) more quietly
                const tone = a?.status ? ` ${a.status}` : ''
                const label = a?.kind === 'out' ? t(`history.status.${a.status ? 'moved-done' : 'moved'}`) : a ? t('plan.weekMovedFrom', { session: a.from }) : undefined
                return (
                  <td key={i} className={a?.kind === 'out' ? 'faded' : undefined}>
                    {/* A moved exercise: the arrow reaches back to its day (one or two columns), or points out of / into the week */}
                    {a?.kind === 'from' && <span className={`week-arrow${tone}`} style={{ '--span': a.span }} aria-label={label} />}
                    {a?.kind === 'in' && <span className={`week-glyph${tone}`} aria-label={label}>→</span>}
                    {cell.text ? <span className={`week-text${cell.status ? ` ${cell.status}` : ''}`}>{cell.text}</span> : a?.kind !== 'gone' && a?.kind !== 'pass' && <span className="none">–</span>}
                    {a?.kind === 'out' && <span className={`week-glyph${tone}`} aria-label={label}>→</span>}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
