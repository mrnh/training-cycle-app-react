import { isoDay } from './format'
import { setBaseline } from './backupReminder'

const two = (n) => String(n).padStart(2, '0')

/** Name of a backup file: date and time of the export (local time), "20261130_1711_training-data.json" for 5:11 pm. */
export const backupFileName = (now = new Date()) =>
  `${isoDay(now).replaceAll('-', '')}_${two(now.getHours())}${two(now.getMinutes())}_training-data.json`

/** Download all data as a JSON file, and count the reminder from now. */
export function exportBackup(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = backupFileName()
  a.click()
  URL.revokeObjectURL(a.href)
  setBaseline(state)
}
