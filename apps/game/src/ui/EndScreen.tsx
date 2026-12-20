import { KNOT_KEYS, formatNaira } from '@marivo/shared'
import { WORLD } from '../app/flags'
import { ME, useGame } from '../store/game'
import { goHome, startMatch } from '../store/session'
import { Figurine } from './Art'
import { KeyArt } from './KeyArt'
import { Sky } from './Sky'
import { KEY_NAMES, colorOf } from './names'

/** The winner stands under the flower arch, then the certificate comes up. */
export function EndScreen() {
  const view = useGame((s) => s.view)
  if (!view?.result) return null
  const { winnerId, how } = view.result
  const winner = view.players.find((p) => p.id === winnerId)!
  const iWon = winnerId === ME
  const others = view.players.filter((p) => p.id !== winnerId).sort((a, b) => b.keys.length - a.keys.length || b.cash - a.cash)
  const who = iWon && winner.name === 'You' ? 'You' : winner.name
  return (
    <div className="veil veil--end">
      <Sky />
      <p className="ido" aria-hidden="true">I do!</p>
      <section className="paper" role="dialog" aria-modal="true" aria-labelledby="end-title">
        <p className="paper__top">Marivo Wedding Certificate</p>
        <Figurine index={Number(winner.avatarId)} face />
        <h2 id="end-title">{who} said “I do!”</h2>
        <p className="paper__how">{how === 'fiveKeys' ? 'All five Knot Keys. One happy ending.' : 'The last one standing with money in hand.'}</p>
        <p className="paper__keys">
          {KNOT_KEYS.map((k) => <i key={k} className={winner.keys.includes(k) ? 'has' : ''} title={KEY_NAMES[k]}><KeyArt name={k} /></i>)}
        </p>
        <ol className="paper__guests" aria-label="The other players">
          {others.map((p) => (
            <li key={p.id} style={{ '--c': colorOf(p) } as React.CSSProperties}>
              <b>{p.name}</b>
              <span>{p.status === 'out' ? 'Out' : `${p.keys.length} ${p.keys.length === 1 ? 'key' : 'keys'}, ${formatNaira(p.cash)}`}</span>
            </li>
          ))}
        </ol>
        <div className="row">
          <button type="button" className="btn" autoFocus onClick={startMatch}>Play again</button>
          <button type="button" className="btn btn--plain" onClick={goHome}>{WORLD ? 'World' : 'Home'}</button>
        </div>
      </section>
    </div>
  )
}
