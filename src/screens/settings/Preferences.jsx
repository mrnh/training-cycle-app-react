import Segmented from '../../components/Segmented'
import { canVibrate, isIOS, getRestSound, getRestVibrate, playRestAlert, setRestSound, setRestVibrate, unlockRestAlert } from '../../restAlertOutput'
import { useStored } from '../../useStored'
import ScreenHeader from '../../components/ScreenHeader'
import { DATE_FORMATS, ROUNDINGS, ROUNDING_MODES, UNITS, dateFormat, rounding, roundingMode, unit } from '../../format'
import { update } from '../../store'
import { LANGUAGE_OPTIONS, getLanguage, t } from '../../i18n'

/** Settings → Preferences: language, weight unit, rounding of planned weights, date format. */
export default function Preferences({ onBack }) {
  const [sound, changeSound] = useStored(getRestSound, setRestSound)
  const [vibrate, changeVibrate] = useStored(getRestVibrate, setRestVibrate)
  const onOff = [{ id: 'on', label: t('settings.on') }, { id: 'off', label: t('settings.off') }]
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
        {/* A signal when the rest of a set is over; picking On plays it once, so you hear what it is */}
        <div className="pref">
          <h3>{t('settings.restTimer')}</h3>
          <div className="row unit-row">
            <h3>{t('settings.sound')}</h3>
            <Segmented
              label={t('settings.restSound')}
              options={onOff}
              value={sound ? 'on' : 'off'}
              onChange={(v) => {
                changeSound(v === 'on')
                if (v === 'on') {
                  unlockRestAlert()
                  playRestAlert('set')
                }
              }}
            />
          </div>
          <div className="row unit-row">
            <h3>{t('settings.vibration')}</h3>
            <Segmented
              label={t('settings.restVibrate')}
              options={onOff.map((o) => ({ ...o, disabled: !canVibrate() }))}
              value={vibrate && canVibrate() ? 'on' : 'off'}
              onChange={(v) => {
                changeVibrate(v === 'on')
                if (v === 'on') playRestAlert('set')
              }}
            />
          </div>
          {!canVibrate() && isIOS() && <p className="muted small">{t('settings.iosNoVibration')}</p>}
        </div>
      </section>
    </div>
  )
}
