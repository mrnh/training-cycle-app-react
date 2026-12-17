import { isoDay } from './format'
import { markExported } from './backupReminder'
import { workoutsCsv } from './csv'

const two = (n) => String(n).padStart(2, '0')

/** Name of a backup file: date and time of the export (local time), "20261130_1711_training-data.json" for 5:11 pm. */
const exportFileName = (now, name) => `${isoDay(now).replaceAll('-', '')}_${two(now.getHours())}${two(now.getMinutes())}_${name}`
export const backupFileName = (now = new Date()) => exportFileName(now, 'training-data.json')

/**
 * Hand a backup file to the share sheet (Save to Files, iCloud, AirDrop, Mail...). Resolves with
 * 'shared', 'cancelled' (the sheet was dismissed) or 'download' (not possible here: download it instead).
 */
export async function shareBackup(file, nav = navigator) {
  if (!nav.canShare?.({ files: [file] })) return 'download'
  try {
    await nav.share({ files: [file] })
    return 'shared'
  } catch (e) {
    return e?.name === 'AbortError' ? 'cancelled' : 'download'
  }
}

function downloadFile(file) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = file.name
  a.click()
  URL.revokeObjectURL(a.href)
}

/** Hand a file to the share sheet where there is one, else download it. Resolves with 'shared', 'downloaded' or 'cancelled'. */
async function deliver(file) {
  const result = await shareBackup(file)
  if (result !== 'download') return result
  downloadFile(file)
  return 'downloaded'
}

/**
 * Export all data as a JSON file: through the share sheet where there is one, else as a download.
 * Notes the export for the reminder unless the share sheet was dismissed.
 */
export async function exportBackup(state) {
  const file = new File([JSON.stringify(state, null, 2)], backupFileName(), { type: 'application/json' })
  const result = await deliver(file)
  if (result !== 'cancelled') markExported(state)
  return result
}

/** Export the finished workouts as a CSV file for spreadsheets (no backup: it does not count for the reminder). */
export const exportWorkoutsCsv = (state) =>
  deliver(new File([workoutsCsv(state)], exportFileName(new Date(), 'training-workouts.csv'), { type: 'text/csv' }))
