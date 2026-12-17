import { useState } from 'react'
import { exportBackup } from '../backup'
import { fmtDateShort, isoDay } from '../format'
import { getBaseline, reminderDueNow, remindLater, isLaterThisVisit, setBaseline } from '../backupReminder'
import { t } from '../i18n'

/**
 * The in-app backup reminder: a card, when one is due (see backupReminder.js), with Export backup
 * and two ways to put it off: "Ask me later" (until the app is opened again) and "Skip Backup"
 * (until the next reminder is due). Shown on Overview, and on a session just finished.
 */
export default function BackupReminder({ state }) {
  const [, update] = useState(0)
  const refresh = () => update((n) => n + 1)
  if (isLaterThisVisit() || !reminderDueNow(state)) return null
  const exportedAt = getBaseline()?.exportedAt // when a backup was last exported, if ever

  return (
    <section className="card highlight reminder-card" role="status">
      <strong>{t('reminder.title')}</strong>
      <p className="muted small">{exportedAt ? t('reminder.lastBackup', { date: fmtDateShort(isoDay(new Date(exportedAt))) }) : t('reminder.never')}</p>
      <div className="button-row">
        <button
          className="primary"
          onClick={async () => {
            await exportBackup(state) // through the share sheet where there is one
            refresh()
          }}
        >
          {t('settings.export')}
        </button>
        <button
          onClick={() => {
            remindLater()
            refresh()
          }}
        >
          {t('reminder.later')}
        </button>
        <button
          onClick={() => {
            setBaseline(state)
            refresh()
          }}
        >
          {t('reminder.skip')}
        </button>
      </div>
    </section>
  )
}
