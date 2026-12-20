import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { play } from '../audio/sound'
import { loadProfile, saveProfile } from '../store/save'
import { goHome, restartMatch } from '../store/session'
import { Instead } from '../app/ErrorBoundary'
import { useGame } from '../store/game'
import { Figurine } from './Art'
import { PIECES } from './names'
import { SoundButton } from './SoundButton'

const Turntable = lazy(() => import('./Turntable').then((m) => ({ default: m.Turntable })))
const N = PIECES.length

/** The showroom. Swipe or tap a figurine to bring it to the front. */
export function PickScreen() {
  const [profile, setProfile] = useState(loadProfile)
  const { name, piece, bots } = profile
  const from = useRef<number | null>(null)
  const swiped = useRef(false)
  const flat = useGame((s) => s.flat)
  const [live, setLive] = useState(false)
  const onLive = useCallback(() => setLive(true), [])
  /** 0 is the front, 1 and 2 are to the right, -1 and -2 to the left, 3 is hidden. */
  const place = (i: number) => ((i - piece + N + 2) % N) - 2
  useEffect(() => saveProfile(profile), [profile])
  const choose = (i: number) => {
    play('tap')
    setProfile((p) => ({ ...p, piece: (i + PIECES.length) % PIECES.length }))
  }

  return (
    <main className="gallery" style={{ '--c': PIECES[piece]!.color } as React.CSSProperties}>
      <i className="curtain curtain--left" /><i className="curtain curtain--right" /><i className="pelmet" />
      <header><button type="button" className="pillow" onClick={goHome}>Back</button><h1>Choose your piece</h1><SoundButton /></header>
      <div
        className={live && !flat ? 'show show--live' : 'show'} role="radiogroup" aria-label="Pieces"
        onPointerDown={(e) => { from.current = e.clientX; swiped.current = false }}
        onPointerMove={(e) => {
          // Change as soon as the finger has moved far enough, not when it lifts
          if (from.current === null || swiped.current) return
          const d = e.clientX - from.current
          if (Math.abs(d) > 32) { swiped.current = true; choose(piece + (d < 0 ? 1 : -1)) }
        }}
        onPointerUp={(e) => {
          const start = from.current
          from.current = null
          if (swiped.current || start === null) return
          // A tap on either side of the stage brings the next piece that way
          const box = e.currentTarget.getBoundingClientRect()
          const x = (e.clientX - box.left) / box.width
          if (x < 0.3) choose(piece - 1)
          else if (x > 0.7) choose(piece + 1)
        }}
      >
        {PIECES.map((p, i) => {
          const at = place(i)
          return (
            <button
              key={p.name} type="button" role="radio" aria-checked={i === piece} aria-label={p.name} className={`stand stand--${at}`}
              style={{ '--c': p.color } as React.CSSProperties} tabIndex={-1}
            >
              <Figurine index={i} />
            </button>
          )
        })}
        <button type="button" className="arrow arrow--left" aria-label="Previous piece" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onClick={() => choose(piece - 1)}><Chevron /></button>
        <button type="button" className="arrow arrow--right" aria-label="Next piece" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onClick={() => choose(piece + 1)}><Chevron /></button>
        {!flat && <Instead of={null}><Suspense fallback={null}><Turntable piece={piece} place={place} onLive={onLive} /></Suspense></Instead>}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); play('key'); restartMatch() }}>
        <div key={piece} className="gallery__who" aria-live="polite"><h2>{PIECES[piece]!.name}</h2><p>{PIECES[piece]!.line}</p></div>
        <div className="gallery__row">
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
        <button type="submit" className="btn btn--lg">Start</button>
      </form>
    </main>
  )
}

const Chevron = () => (
  <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m9 5 7 7-7 7" /></svg>
)
