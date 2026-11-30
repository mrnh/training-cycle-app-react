/**
 * Icons of the tab bar: calendar (Overview), dumbbell (Session), clock (History), gear (Settings).
 * Outlined when the tab is not open; the open tab's icon is filled in.
 */
export default function TabIcon({ id, active }) {
  const shape = active ? { fill: 'currentColor', fillOpacity: 0.22 } : { fill: 'none' }
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {id === 'overview' && (
        <>
          <rect x="3" y="5" width="18" height="16" rx="3" {...shape} />
          <path d="M3 10h18M8 3v4M16 3v4" fill="none" />
        </>
      )}
      {id === 'session' && (
        <>
          <rect x="5" y="6" width="3.5" height="12" rx="1.2" fill={active ? 'currentColor' : 'none'} />
          <rect x="15.5" y="6" width="3.5" height="12" rx="1.2" fill={active ? 'currentColor' : 'none'} />
          <path d="M8.5 12h7M2 9.5v5M22 9.5v5" fill="none" />
        </>
      )}
      {id === 'history' && (
        <>
          <circle cx="12" cy="12" r="9" {...shape} />
          <path d="M12 7v5l3 2" fill="none" />
        </>
      )}
      {id === 'settings' && (
        <>
          <circle cx="12" cy="12" r="3" fill="none" />
          <path
            d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"
            {...shape}
          />
        </>
      )}
    </svg>
  )
}
