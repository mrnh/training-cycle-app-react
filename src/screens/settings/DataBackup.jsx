import { useRef, useState } from 'react'
import ScreenHeader from '../../components/ScreenHeader'
import useConfirm from '../../components/useConfirm'
import { todayIso } from '../../format'
import { migrate, replaceState } from '../../store'
import { sampleState } from '../../sampleData'
import Segmented from '../../components/Segmented'
import { PUSH_AVAILABLE, REMINDER_EVERY, REMINDER_MODES, getReminderEvery, getReminderMode, setReminderEvery, setReminderMode } from '../../backupReminder'
import { useStored } from '../../useStored'
import { t } from '../../i18n'

// Running as an installed home-screen app (not in a browser tab)
const installed = window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true

/** Settings → Data & backup: export, import, sample data, and deleting everything. */
export default function DataBackup({ state, onBack }) {
  const [notice, setNotice] = useState(null) // { text, detail, error } shown as a banner on top
  const [reminder, changeReminder] = useStored(getReminderMode, setReminderMode)
  const [every, changeEvery] = useStored(getReminderEvery, setReminderEvery)
  const fileRef = useRef(null)
  const [confirmDialog, confirm] = useConfirm()

  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${todayIso().replaceAll('-', '')}_training-data.json` // 20261125_training-data.json
    a.click()
    URL.revokeObjectURL(a.href)
    setNotice({ text: t('settings.backupDownloaded') })
  }

  async function importData(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      // Older backups are converted to the current format
      const data = migrate(JSON.parse(await file.text()))
      if (!data) throw new Error('not a backup')
      const ok = await confirm({
        title: t('settings.restoreTitle'),
        message: t('settings.restoreMessage'),
        confirmLabel: t('settings.restore'),
        danger: true,
      })
      if (!ok) return
      replaceState(data)
      const workouts = data.cycles.reduce((n, c) => n + Object.keys(c.finished).length, 0)
      setNotice({
        text: t('settings.restored'),
        detail: t('settings.restoredDetail', { cycles: t('settings.cyclesCount', { count: data.cycles.length }), workouts: t('settings.workoutsCount', { count: workouts }) }),
      })
    } catch {
      setNotice({ text: t('settings.notBackup'), error: true })
    }
  }

  async function loadSample() {
    const ok = await confirm({
      title: t('settings.sampleTitle'),
      message: t('settings.sampleMessage'),
      confirmLabel: t('settings.sampleConfirm'),
      danger: true,
    })
    if (!ok) return
    replaceState(sampleState({ unit: state.unit, dateFormat: state.dateFormat }))
    setNotice({ text: t('settings.sampleLoaded') })
  }

  async function resetAll() {
    const ok = await confirm({
      title: t('settings.deleteTitle'),
      message: t('settings.deleteMessage'),
      confirmLabel: t('settings.deleteConfirm'),
      danger: true,
    })
    if (!ok) return
    replaceState(null)
  }

  return (
    <div className="screen">
      <ScreenHeader title={t('settings.data')} backLabel={t('settings.back')} onBack={onBack} />
      {/* Result of the last export, import or sample data, on top where it can't be missed */}
      {notice && (
        <div className={`notice ${notice.error ? 'is-error' : ''}`} role={notice.error ? 'alert' : 'status'}>
          <span className="notice-icon" aria-hidden="true">{notice.error ? '!' : '✓'}</span>
          <div>
            <strong>{notice.text}</strong>
            {notice.detail && <p className="small">{notice.detail}</p>}
          </div>
        </div>
      )}
      <section className="card">
        <p className="muted small">{t('settings.dataIntro')}</p>
        {/* In the browser (not the installed app): on iPhone the home-screen app has its own,
            empty storage, so the data has to be carried over once */}
        {!installed && <p className="muted small">{t('settings.iphoneHint')}</p>}
        <div className="button-row">
          <button onClick={exportData}>{t('settings.export')}</button>
          <button onClick={() => fileRef.current.click()}>{t('settings.import')}</button>
          {/* No file type filter: only the content counts, whatever the file is called */}
          <input ref={fileRef} type="file" hidden onChange={importData} />
        </div>
        <button onClick={loadSample}>{t('settings.useSample')}</button>
      </section>
      <section className="card reminder">
        <div className="row unit-row">
          <h2>{t('settings.backupReminder')}</h2>
          <Segmented
            label={t('settings.reminderMode')}
            options={REMINDER_MODES.map((m) => ({ id: m, label: t(`settings.reminder.${m}`), disabled: m === 'push' && !PUSH_AVAILABLE }))}
            value={reminder}
            onChange={changeReminder}
          />
        </div>
        {/* Push needs a server to send it; not available yet */}
        {reminder === 'in-app' && (
          <div className="row unit-row end">
            <Segmented
              label={t('settings.reminderEvery')}
              options={REMINDER_EVERY.map((e) => ({ id: e, label: t(`settings.reminderEveryOptions.${e}`) }))}
              value={every}
              onChange={changeEvery}
            />
          </div>
        )}
      </section>
      <section className="card">
        <h2>{t('settings.reset')}</h2>
        <button className="danger" onClick={resetAll}>{t('settings.deleteAll')}</button>
      </section>
      {confirmDialog}
    </div>
  )
}
