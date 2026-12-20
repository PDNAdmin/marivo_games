import { useEffect, useState } from 'react'
import { useGame } from '../store/game'
import { loadProfile, saveProfile } from '../store/save'
import { goHome, restartMatch } from '../store/session'
import { PIECES } from './names'

export function PickScreen() {
  const [profile, setProfile] = useState(loadProfile)
  const { name, piece, bots } = profile

  useEffect(() => {
    saveProfile(profile)
    useGame.setState({ picked: profile.piece })
  }, [profile])

  return (
    <main className="pick">
      <form className="pick__panel" onSubmit={(e) => { e.preventDefault(); restartMatch() }}>
        <fieldset>
          <legend>Choose your piece</legend>
          <div className="pieces">
            {PIECES.map((p, i) => (
              <label key={p.name} style={{ '--c': p.color } as React.CSSProperties}>
                <input type="radio" name="piece" checked={piece === i} onChange={() => setProfile({ ...profile, piece: i })} />
                <span>{p.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="pick__row">
          <label className="field">
            <span>Your name</span>
            <input
              type="text" value={name} maxLength={12} placeholder="You" autoComplete="off" enterKeyHint="done"
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            />
          </label>
          <fieldset>
            <legend>Opponents</legend>
            <div className="seg">
              {[1, 2, 3].map((n) => (
                <label key={n}>
                  <input type="radio" name="bots" checked={bots === n} onChange={() => setProfile({ ...profile, bots: n })} />
                  <span>{n}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="row row--pick">
          <button type="button" className="btn btn--quiet" onClick={goHome}>Back</button>
          <button type="submit" className="btn btn--lg">Start match</button>
        </div>
      </form>
    </main>
  )
}
