import { useState } from 'react'
import logoUrl from '../../../../img/marivo-logo-white.svg'
import { useGame } from '../store/game'
import { loadMatch } from '../store/save'
import { resumeMatch } from '../store/session'

const COMING_SOON = [
  'Play with friends', 'Couple Chemistry', 'Party Mode', 'Wardrobe and fashion packs', 'Leagues and tournaments',
  'Wedding Quest', 'More cultural editions',
]

export function HomeScreen() {
  const [canResume] = useState(() => loadMatch() !== null)
  const [asked, setAsked] = useState('')
  const play = () => useGame.setState({ screen: 'pick' })
  return (
    <main className="home">
      <img className="home__logo" src={logoUrl} alt="MARIVO" width="118" height="46" />
      <h1>Collect 5 Knot Keys. Say “I do”.</h1>
      <div className="home__play">
        {canResume && <button type="button" className="btn btn--xl" onClick={resumeMatch}>Continue match</button>}
        <button type="button" className={canResume ? 'btn btn--lg btn--quiet' : 'btn btn--xl'} onClick={play}>
          {canResume ? 'New match' : 'Play'}
        </button>
      </div>
      <section className="soon" aria-labelledby="soon-title">
        <h2 id="soon-title">Coming soon</h2>
        <ul>
          {COMING_SOON.map((name) => (
            <li key={name}>
              <button type="button" onClick={() => setAsked(name)}><Lock />{name}</button>
            </li>
          ))}
        </ul>
        <p role="status">{asked && `${asked}: coming soon.`}</p>
      </section>
    </main>
  )
}

const Lock = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    <path d="M7 10V8a5 5 0 0 1 10 0v2" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <rect x="4" y="10" width="16" height="11" rx="3" fill="currentColor" />
  </svg>
)
