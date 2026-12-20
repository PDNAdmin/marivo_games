import { useEffect, useState } from 'react'
import logoUrl from '../../../../img/marivo-logo-white.svg'
import { play } from '../audio/sound'
import reel from '../data/reel.json'
import { useGame } from '../store/game'
import { markSeen } from '../store/save'
import { SpaceArt } from './Art'
import { throughClouds } from './Clouds'
import { Loading } from './Loading'

let leaving = false
function leave(): void {
  if (leaving) return
  leaving = true
  markSeen('reel')
  play('whoosh')
  void throughClouds(() => {
    useGame.setState({ screen: 'world', welcome: true })
    play('slam')
  }).finally(() => void (leaving = false))
}

/** A short story about the wedding, told over the board. All words and timings are in reel.json. */
export function ReelScreen() {
  const beat = useGame((s) => s.beat)
  const [canSkip, setCanSkip] = useState(false)
  const now = reel.beats[beat]!
  const ready = useGame((s) => s.planet)
  /** The story is over, but the planet has not arrived. */
  const [over, setOver] = useState(false)
  useEffect(() => {
    if (over && ready) leave()
  }, [over, ready])

  useEffect(() => {
    const id = setTimeout(() => setCanSkip(true), 1500)
    return () => clearTimeout(id)
  }, [])
  useEffect(() => {
    if (beat > 0) play(now.art.length ? 'card' : 'whoosh')
    const id = setTimeout(() => (beat + 1 < reel.beats.length ? useGame.setState({ beat: beat + 1 }) : setOver(true)), now.ms)
    return () => clearTimeout(id)
  }, [beat, now])

  return (
    <main className="reel">
      <div className="reel__art" key={`a${beat}`}>
        {now.art.map((tile, i) => <span key={tile} style={{ animationDelay: `${0.25 + i * 0.18}s` }}><SpaceArt tile={tile} /></span>)}
        {beat === reel.beats.length - 1 && <img src={logoUrl} alt="MARIVO" width="300" height="118" />}
      </div>
      <p key={beat} className="reel__caption" role="status">{now.caption}</p>
      <div className="reel__dots" aria-hidden="true">{reel.beats.map((_, i) => <i key={i} className={i <= beat ? 'on' : ''} />)}</div>
      {over && <Loading />}
      {canSkip && !over && <button type="button" className="pillow" onClick={() => setOver(true)}>Skip</button>}
    </main>
  )
}
