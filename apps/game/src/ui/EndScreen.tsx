import { formatNaira } from '@marivo/shared'
import { WORLD } from '../app/flags'
import { ME, useGame } from '../store/game'
import { goHome, startMatch } from '../store/session'
import { colorOf } from './names'

export function EndScreen() {
  const view = useGame((s) => s.view)
  if (!view?.result) return null
  const { winnerId, how } = view.result
  const winner = view.players.find((p) => p.id === winnerId)!
  const iWon = winnerId === ME
  const ranked = [...view.players].sort(
    (a, b) => Number(b.id === winnerId) - Number(a.id === winnerId) || b.keys.length - a.keys.length || b.cash - a.cash,
  )
  return (
    <div className="veil veil--end">
      <section className="sheet" role="dialog" aria-modal="true" aria-labelledby="end-title">
        <h2 id="end-title" className="ido">I do!</h2>
        <p className="end__how">
          {iWon ? 'You won' : `${winner.name} won`} {how === 'fiveKeys' ? 'with all 5 Knot Keys.' : 'as the last player with money.'}
        </p>
        <ol className="ranks">
          {ranked.map((p) => (
            <li key={p.id}>
              <i style={{ background: colorOf(p) }} />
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
