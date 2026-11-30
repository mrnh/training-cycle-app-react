import { useState } from 'react'
import { exportBackup } from '../backup'
import { daysSince, getBaseline, reminderDueNow, remindLater, isLaterThisVisit, setBaseline } from '../backupReminder'
import { t } from '../i18n'

/**
 * The in-app backup reminder: a card, when one is due (see backupReminder.js), with Export backup
 * and two ways to put it off: "Later" (until the app is opened again) and "Skip" (until the next
 * reminder is due). Shown on Overview, and on a session just finished.
 */
export default function BackupReminder({ state }) {
  const [, update] = useState(0)
  const refresh = () => update((n) => n + 1)
  if (isLaterThisVisit() || !reminderDueNow(state)) return null
  const days = daysSince(getBaseline())

  return (
    <section className="card highlight reminder-card" role="status">
      <strong>{t('reminder.title')}</strong>
      <p className="muted small">{days == null ? t('reminder.never') : days === 0 ? t('reminder.today') : t('reminder.lastBackup', { count: days })}</p>
      <div className="button-row">
        <button
          className="primary"
          onClick={() => {
            exportBackup(state)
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
      <p className="muted small">{t('reminder.hint')}</p>
    </section>
  )
}
