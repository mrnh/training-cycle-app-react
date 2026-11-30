import { useEffect, useState } from 'react'
import { hms } from '../format'
import { t } from '../i18n'

/** How long the open session has been going (h:mm:ss, counting up), from its start time. */
export default function SessionTimer({ since }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="session-timer" role="timer" aria-label={t('session.elapsed')}>
      {hms((now - Date.parse(since)) / 1000)}
    </span>
  )
}
