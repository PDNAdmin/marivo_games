import { useEffect, useRef, useState } from 'react'
import posterUrl from '../assets/planet-poster.webp'
import { play } from '../audio/sound'
import { useGame } from '../store/game'
import { loadMatch, seen } from '../store/save'
import { resumeMatch } from '../store/session'
import { DISTRICTS, districtAt, planet, turnTo } from '../world/globe'
import { throughClouds } from './Clouds'
import { SoundButton } from './SoundButton'

/** Falls through the clouds, onto the table. */
function dive(then: () => void): void {
  if (planet.diving) return
  planet.diving = true
  turnTo('wedding_town')
  play('whoosh')
  setTimeout(() => void throughClouds(then), 480)
}
const clampZoom = (z: number) => Math.max(0.85, Math.min(1.7, z))

export function WorldScreen() {
  const district = useGame((s) => s.district)
  const welcome = useGame((s) => s.welcome)
  const flat = useGame((s) => s.flat)
  const [canResume] = useState(() => loadMatch() !== null)
  const [hint, setHint] = useState(() => !seen('howto'))
  const chips = useRef<HTMLDivElement>(null)
  const fingers = useRef(new Map<number, { x: number; y: number }>())
  const moved = useRef(0)
  const pinch = useRef(0)

  useEffect(() => {
    planet.dive = 0
    planet.diving = false
    planet.zoom = 1
    if (!welcome) return
    const id = setTimeout(() => useGame.setState({ welcome: false }), 2900)
    return () => clearTimeout(id)
  }, [welcome])

  const pick = (i: number) => {
    setHint(false)
    play('tap')
    planet.zoom = 1
    useGame.setState({ district: i })
    turnTo(DISTRICTS[i]!.id)
    const box = chips.current
    const chip = box?.children[i] as HTMLElement | undefined
    if (box && chip) box.scrollTo({ left: chip.offsetLeft - (box.clientWidth - chip.clientWidth) / 2, behavior: 'smooth' })
  }
  const spread = () => {
    const [a, b] = [...fingers.current.values()]
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
  }
  const down = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    moved.current = fingers.current.size > 1 ? 99 : 0
    pinch.current = spread()
    planet.held = true
    planet.goal = null
    planet.spinX = planet.spinY = 0
  }
  const move = (e: React.PointerEvent) => {
    const was = fingers.current.get(e.pointerId)
    if (!was) return
    const dx = e.clientX - was.x
    const dy = e.clientY - was.y
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    planet.touched = performance.now()
    if (fingers.current.size > 1) {
      const now = spread()
      if (pinch.current) planet.zoom = clampZoom((planet.zoom * now) / pinch.current)
      pinch.current = now
      return
    }
    moved.current += Math.abs(dx) + Math.abs(dy)
    planet.yaw += dx * 0.006
    planet.pitch += dy * 0.006
    planet.spinX = dx * 0.24
    planet.spinY = dy * 0.24
  }
  const up = (e: React.PointerEvent) => {
    if (!fingers.current.delete(e.pointerId)) return
    planet.held = fingers.current.size > 0
    if (moved.current > 10 || e.type === 'pointercancel') return
    const id = districtAt(e.clientX, e.clientY)
    if (id) pick(DISTRICTS.findIndex((d) => d.id === id))
    else useGame.setState({ district: null })
  }

  const chosen = district === null ? null : DISTRICTS[district]!
  const start = () => dive(() => useGame.setState({ screen: seen('howto') ? 'pick' : 'howto' }))
  return (
    <main className={`world${welcome ? ' world--welcome' : ''}`}>
      {flat && <img className="world__poster" src={posterUrl} alt="" />}
      <div
        className="world__touch" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onWheel={(e) => { planet.zoom = clampZoom(planet.zoom * Math.exp(-e.deltaY * 0.001)); planet.touched = performance.now() }}
      />
      <div className="corner"><SoundButton /></div>
      {welcome && <h1 className="welcome"><span>Welcome to</span> Marivo World</h1>}
      <div className="world__bottom">
        <section className="place" aria-live="polite" key={district ?? -1}>
          <div>
            <h2>{chosen?.name ?? 'Marivo World'}</h2>
            <p>{chosen?.line ?? 'Spin the planet. One place is open today.'}</p>
          </div>
          {!chosen || chosen.live ? (
            <>
              <button type="button" className="btn btn--lg" onClick={start}>Play Board Game</button>
              {canResume && <button type="button" className="btn btn--quiet" onClick={() => dive(resumeMatch)}>Continue your match</button>}
            </>
          ) : <b className="badge">Coming soon</b>}
        </section>
        <div className="chips" ref={chips} role="group" aria-label="Places">
          {DISTRICTS.map((d, i) => (
            <button key={d.id} type="button" className={`chip${d.live ? ' chip--live' : ''}${hint && d.live ? ' chip--hint' : ''}`} aria-pressed={district === i} onClick={() => pick(i)}>
              {!d.live && <Lock />}{d.name}
            </button>
          ))}
        </div>
      </div>
    </main>
  )
}

const Lock = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-label="Locked" role="img">
    <path d="M7 10V8a5 5 0 0 1 10 0v2" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <rect x="4" y="10" width="16" height="11" rx="3" fill="currentColor" />
  </svg>
)
