import { todayIso } from './format'
import { setBaseline } from './backupReminder'

/** Download all data as a JSON file, and count the reminder from now. */
export function exportBackup(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${todayIso().replaceAll('-', '')}_training-data.json` // 20261125_training-data.json
  a.click()
  URL.revokeObjectURL(a.href)
  setBaseline(state)
}
