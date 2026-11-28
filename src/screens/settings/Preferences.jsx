import Segmented from '../../components/Segmented'
import ScreenHeader from '../../components/ScreenHeader'
import { DATE_FORMATS, ROUNDINGS, ROUNDING_MODES, UNITS, dateFormat, rounding, roundingMode, unit } from '../../program'
import { update } from '../../store'
import { LANGUAGE_OPTIONS, getLanguage, t } from '../../i18n'

/** Settings → Preferences: language, weight unit, rounding of planned weights, date format. */
export default function Preferences({ onBack }) {
  return (
    <div className="screen">
      <ScreenHeader title={t('settings.preferences')} backLabel={t('settings.back')} onBack={onBack} />
      {/* One block per preference (control and its note), divided by lines */}
      <section className="card">
        <div className="pref">
          <div className="row unit-row">
            <h3>{t('settings.language')}</h3>
            <Segmented
              label={t('settings.language')}
              options={LANGUAGE_OPTIONS.map((l) => ({ id: l.id, label: l.flag, name: l.name, flag: true }))}
              value={getLanguage()}
              onChange={(l) => update((d) => void (d.language = l))}
            />
          </div>
        </div>
        <div className="pref">
          <div className="row unit-row">
            <h3>{t('settings.units')}</h3>
            <Segmented
              label={t('settings.weightUnit')}
              options={UNITS.map((u) => ({ id: u, label: u }))}
              value={unit()}
              onChange={(u) => update((d) => void (d.unit = u))}
            />
          </div>
          <p className="muted small">{t('settings.unitHint')}</p>
        </div>
        <div className="pref">
          <div className="row unit-row">
            <h3>{t('settings.rounding')}</h3>
            <Segmented
              label={t('settings.roundingDirection')}
              options={ROUNDING_MODES.map((m) => ({ id: m.id, label: t(`rounding.${m.id}`) }))}
              value={roundingMode()}
              onChange={(m) => update((d) => void (d.roundingMode = m))}
            />
          </div>
          <div className="row unit-row end">
            <Segmented
              label={t('settings.roundingPlanned')}
              options={ROUNDINGS.map((r) => ({ id: r, label: `${r === 0.1 ? '.1' : r} ${unit()}` }))}
              value={rounding()}
              onChange={(r) => update((d) => void (d.rounding = r))}
            />
          </div>
          <p className="muted small">{t('settings.roundingHint')}</p>
        </div>
        <div className="pref">
          <div className="row unit-row">
            <h3>{t('settings.dateFormat')}</h3>
            <Segmented
              label={t('settings.dateFormat')}
              options={DATE_FORMATS}
              value={dateFormat()}
              onChange={(f) => update((d) => void (d.dateFormat = f))}
            />
          </div>
        </div>
      </section>
    </div>
  )
}
