import logoUrl from '../../../../img/marivo-logo-white.svg'
import { play } from '../audio/sound'
import { useGame } from '../store/game'
import { seen } from '../store/save'
import { throughClouds } from './Clouds'

/** The first tap also unlocks sound. */
export function BeginScreen() {
  const ready = useGame((s) => s.ready)
  const begin = () => {
    play('whoosh')
    if (seen('reel')) void throughClouds(() => useGame.setState({ screen: 'world' }))
    else useGame.setState({ screen: 'reel', beat: 0 })
  }
  return (
    <button type="button" className="begin" onClick={begin} disabled={!ready}>
      <img src={logoUrl} alt="MARIVO" width="330" height="130" />
      <span>{ready ? 'Tap to begin' : 'Setting the table…'}</span>
    </button>
  )
}
