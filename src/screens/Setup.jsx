import { useRef, useState } from 'react'
import CycleSetup from '../components/CycleSetup'
import { DEFAULT_CATALOG } from '../exercises'
import { DEFAULT_PROGRAM, emptyLifts } from '../plan'
import { initialState, migrate, replaceState } from '../store'
import { t } from '../i18n'

/** Under the programs: carry on from an exported backup instead (there is nothing to overwrite yet, so no question). */
function RestoreBackup() {
  const fileRef = useRef(null)
  const [error, setError] = useState(false)

  async function load(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      // Older backups are converted to the current format
      const data = migrate(JSON.parse(await file.text()))
      if (!data) throw new Error('not a backup')
      replaceState(data)
    } catch {
      setError(true)
    }
  }

  return (
    <section className="card">
      <p className="muted small">{t('setup.restoreHint')}</p>
      {error && <p className="small" role="alert">{t('settings.notBackup')}</p>}
      <button onClick={() => fileRef.current.click()}>{t('setup.restore')}</button>
      {/* No file type filter: only the content counts, whatever the file is called */}
      <input ref={fileRef} type="file" hidden onChange={load} />
    </section>
  )
}

/** First start: the setup of a cycle, with every program on offer and no numbers yet, or a backup to restore. */
export default function Setup() {
  return (
    <CycleSetup
      title={t('setup.title')}
      chooseText={t('setup.choose')}
      defaults={{ programId: DEFAULT_PROGRAM.id, options: DEFAULT_PROGRAM.defaults }}
      liftsFor={emptyLifts}
      catalog={DEFAULT_CATALOG}
      footer={<RestoreBackup />}
      onStart={({ startDate, oneRM, primaries, programId, options }) => replaceState(initialState(startDate, oneRM, primaries, programId, options))}
    />
  )
}
