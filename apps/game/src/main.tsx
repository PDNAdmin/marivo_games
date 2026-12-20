import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { useGame } from './store/game'
import './styles.css'
import './regal.css'

// Lets browser tests read the state and speed the game up. Not in production builds.
if (import.meta.env.DEV) Object.assign(window, { marivo: useGame })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
