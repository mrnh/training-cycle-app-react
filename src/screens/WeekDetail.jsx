import ScreenHeader from '../components/ScreenHeader'
import { programOf, weekRange } from '../plan'
import { t } from '../i18n'

/** One week of the cycle, opened from its name on the Overview. Still empty: it only says which week it is. */
export default function WeekDetail({ cycle, week, onBack }) {
  return (
    <div className="screen">
      <ScreenHeader title={t('plan.week', { n: week })} subtitle={weekRange(cycle, week)} backLabel={t('plan.backToOverview')} onBack={onBack} />
      <p className="muted center">{t('plan.weekDetailHint', { n: week, total: programOf(cycle).weeks.length })}</p>
    </div>
  )
}
