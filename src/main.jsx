import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { startTheme } from './theme'
import { adoptIconQuery } from './appIcon'

// An icon chosen in the installed app arrives in the link; the query is removed again, since
// iOS would otherwise save it in the home-screen shortcut's address
if (adoptIconQuery(location.search)) history.replaceState(null, '', location.pathname + location.hash)
startTheme()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
