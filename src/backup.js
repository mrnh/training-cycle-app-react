import { isoDay } from './format'
import { markExported } from './backupReminder'

const two = (n) => String(n).padStart(2, '0')

/** Name of a backup file: date and time of the export (local time), "20261130_1711_training-data.json" for 5:11 pm. */
export const backupFileName = (now = new Date()) =>
  `${isoDay(now).replaceAll('-', '')}_${two(now.getHours())}${two(now.getMinutes())}_training-data.json`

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

/**
 * Export all data as a JSON file: through the share sheet where there is one, else as a download.
 * Notes the export for the reminder unless the share sheet was dismissed. Resolves with
 * 'shared', 'downloaded' or 'cancelled'.
 */
export async function exportBackup(state) {
  const file = new File([JSON.stringify(state, null, 2)], backupFileName(), { type: 'application/json' })
  let result = await shareBackup(file)
  if (result === 'download') {
    downloadFile(file)
    result = 'downloaded'
  }
  if (result !== 'cancelled') markExported(state)
  return result
}
