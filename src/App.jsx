import { useEffect, useState } from 'react'
import './App.css'
import TabIcon from './components/TabIcon'
import UpdatePrompt from './components/UpdatePrompt'
import useEdgeSwipeBack from './useEdgeSwipeBack'
import useKeyboardSettle from './useKeyboardSettle'
import AbortedCycle from './components/AbortedCycle'
import { cycleAborted, isUnplannedKey, nextUnplannedKey, sessionsOf, unplannedPlan } from './plan'
import { activeSession, nextSession, startSession } from './session'
import History from './screens/History'
import Plan from './screens/Plan'
import WeekDetail from './screens/WeekDetail'
import Session from './screens/Session'
import Settings from './screens/Settings'
import Setup from './screens/Setup'
import { currentCycle, update, useStore } from './store'
import { t } from './i18n'
import { scrollPosition, scrollToY } from './scroll'

const TABS = [
  { id: 'overview' },
  { id: 'session' },
  { id: 'history' },
  { id: 'settings' },
]

/**
 * Keeps the screen from dimming while `on` (a session is in progress), where the browser
 * supports it. The browser drops the lock when the app is hidden, so it is taken again when the
 * app comes back.
 */
function useWakeLock(on) {
  useEffect(() => {
    if (!on || !('wakeLock' in navigator)) return
    let lock = null
    let stopped = false
    const acquire = async () => {
      if (document.visibilityState !== 'visible') return
      try {
        lock = await navigator.wakeLock.request('screen')
        if (stopped) lock.release()
      } catch {
        // Not allowed right now (e.g. low battery mode); nothing to do
      }
    }
    acquire()
    document.addEventListener('visibilitychange', acquire)
    return () => {
      stopped = true
      document.removeEventListener('visibilitychange', acquire)
      lock?.release().catch(() => {})
    }
  }, [on])
}

export default function App() {
  const state = useStore()
  // Ask the browser to keep this app's data even when storage runs low or it's not used for a while
  useEffect(() => {
    navigator.storage?.persist?.().catch(() => {})
  }, [])
  useWakeLock(!!state && state.keepAwake !== false && !!currentCycle(state).active)
  useEdgeSwipeBack(!!state)
  useKeyboardSettle()
  const [tab, setTab] = useState('overview')
  const [selected, setSelected] = useState(null)
  const [week, setWeek] = useState(null) // the week detail view open on the Overview, if any
  // Bumped on every tab tap, so tapping the open tab returns it to its first screen (Settings sub-screens)
  const [tabTaps, setTabTaps] = useState(0)
  // Where a session was opened from ({ tab, selected, scrollY }), for its back button. Tapping a
  // tab starts over.
  const [backStack, setBackStack] = useState([])

  if (state === undefined) return <div className="screen muted center">{t('common.loading')}</div>
  if (state === null)
    return (
      <>
        <main>
          <Setup />
        </main>
        <UpdatePrompt />
      </>
    )

  const cycle = currentCycle(state)
  // The open session, else the next one to start
  const upcoming = () => (activeSession(cycle) ?? nextSession(cycle))?.key ?? sessionsOf(cycle).at(-1).key
  // Pinned when the tab opens, so ticking the last set doesn't jump to the next session.
  // An extra session that was cancelled is gone: its key no longer opens anything
  const selectedOk = selected && (!isUnplannedKey(selected) || cycle.active?.key === selected || !!cycle.finished[selected])
  const sessionKey = (selectedOk && selected) || upcoming()
  const openSession = (key) => {
    setBackStack((s) => [...s, { tab, week, selected: tab === 'session' ? sessionKey : selected, scrollY: scrollPosition() }])
    setSelected(key)
    setTab('session')
    scrollToY(0)
  }
  // A workout outside the program: opened right away, as an open session
  const startExtra = () => {
    const key = nextUnplannedKey(cycle)
    update((d) => startSession(d, currentCycle(d), unplannedPlan(key)))
    setSelected(key)
    scrollToY(0)
  }
  // Back to the screen the session was opened from, at the same scroll position
  const goBack = () => {
    const last = backStack.at(-1)
    setBackStack((s) => s.slice(0, -1))
    setSelected(last.selected)
    setWeek(last.week)
    setTab(last.tab)
    requestAnimationFrame(() => scrollToY(last.scrollY))
  }
  const switchTab = (id) => {
    setBackStack([])
    setWeek(null)
    // Tapping the Session tab opens the session in progress, or the next one to start.
    if (id === 'session') setSelected(upcoming())
    setTab(id)
    setTabTaps((n) => n + 1)
    scrollToY(0)
  }

  return (
    <>
      <main className={tab === 'overview' && week === null ? 'fit' : undefined}>
        {(tab === 'overview' || tab === 'session') && cycleAborted(cycle) && <AbortedCycle state={state} />}
        {tab === 'overview' && !cycleAborted(cycle) && week === null && (
          <Plan
            state={state}
            onOpen={openSession}
            onOpenWeek={(n) => {
              setWeek(n)
              scrollToY(0)
            }}
          />
        )}
        {tab === 'overview' && !cycleAborted(cycle) && week !== null && (
          <WeekDetail
            state={state}
            cycle={cycle}
            week={week}
            onBack={() => {
              setWeek(null)
              scrollToY(0)
            }}
          />
        )}
        {tab === 'session' && !cycleAborted(cycle) && <Session
            key={sessionKey}
            state={state}
            sessionKey={sessionKey}
            onBack={backStack.length ? goBack : undefined}
            onStartExtra={startExtra}
          />}
        {tab === 'history' && <History key={tabTaps} state={state} />}
        {tab === 'settings' && <Settings key={tabTaps} state={state} />}
      </main>
      <UpdatePrompt />
      {/* Where the set bar of an open exercise goes (CurrentSetBar), between the content and the tab bar */}
      <div id="bar-slot" />
      {/* While a workout is open on the Session tab, the bar steps back so it distracts less */}
      <nav className={`tabbar ${tab === 'session' && cycle.active ? 'is-dimmed' : ''}`}>
        {TABS.map((tb) => (
          <button key={tb.id} className={tab === tb.id ? 'active' : ''} onClick={() => switchTab(tb.id)} aria-current={tab === tb.id ? 'page' : undefined}>
            <span className="tab-icon">
              <TabIcon id={tb.id} active={tab === tb.id} />
              {/* A green dot on Session while a workout is open */}
              {tb.id === 'session' && cycle.active && <i className="tab-live" role="img" aria-label={t('tabs.sessionOpen')} />}
            </span>
            {t(`tabs.${tb.id}`)}
          </button>
        ))}
      </nav>
    </>
  )
}
