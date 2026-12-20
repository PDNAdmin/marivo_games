import { useEffect, useState } from 'react'
import logoUrl from '../../../../img/marivo-logo-white.svg'
import { play } from '../audio/sound'
import { useGame } from '../store/game'
import { DEMO } from '../app/flags'
import { seen } from '../store/save'
import { throughClouds } from './Clouds'

/** The first tap also unlocks sound. */
export function BeginScreen() {
  const ready = useGame((s) => s.ready)
  // A very slow phone or network still gets a game: the flat board.
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    if (ready) return
    const timer = setTimeout(() => setSlow(true), 25_000)
    return () => clearTimeout(timer)
  }, [ready])
  const begin = () => {
    if (!ready) useGame.setState({ flat: true, ready: true })
    play('whoosh')
    if (seen('reel') && !DEMO) void throughClouds(() => useGame.setState({ screen: 'world' }))
    else useGame.setState({ screen: 'reel', beat: 0 })
  }
  return (
    <button type="button" className="begin" onClick={begin} disabled={!ready && !slow}>
      <img src={logoUrl} alt="MARIVO" width="330" height="130" />
      <span>{ready ? 'Tap to begin' : slow ? 'Slow connection? Tap for the light board' : 'Setting the table…'}</span>
    </button>
  )
}
