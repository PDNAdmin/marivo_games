import { useEffect, useState } from 'react'
import logoUrl from '../../../../img/marivo-logo-white.svg'
import { play } from '../audio/sound'
import { useGame } from '../store/game'
import { DEMO } from '../app/flags'
import { seen } from '../store/save'
import { throughClouds } from './Clouds'
import { Loading } from './Loading'

/**
 * Ready to tap at once: the story plays over the title picture while the 3D arrives behind it.
 * The first tap also unlocks sound.
 */
export function BeginScreen() {
  const ready = useGame((s) => s.planet)
  const [waiting, setWaiting] = useState(false)
  useEffect(() => {
    if (waiting && ready) void throughClouds(() => useGame.setState({ screen: 'world' }))
  }, [waiting, ready])
  const begin = () => {
    play('whoosh')
    if (!seen('reel') || DEMO) useGame.setState({ screen: 'reel', beat: 0 })
    else setWaiting(true)
  }
  return (
    <main className="begin">
      <img src={logoUrl} alt="MARIVO" width="330" height="130" />
      {waiting ? <Loading /> : <button type="button" onClick={begin} autoFocus>Tap to begin</button>}
    </main>
  )
}
