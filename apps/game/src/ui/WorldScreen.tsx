import { useEffect, useRef, useState } from 'react'
import posterUrl from '../assets/planet-poster.webp'
import { play } from '../audio/sound'
import { useGame } from '../store/game'
import { loadMatch, seen } from '../store/save'
import { resumeMatch } from '../store/session'
import { DISTRICTS, districtAt, planet, turnTo } from '../world/globe'
import { throughClouds } from './Clouds'
import { SoundButton } from './SoundButton'
import { Guide } from './HowToScreen'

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
  const [guide, setGuide] = useState(false)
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
    else {
      planet.tap = { x: e.clientX, y: e.clientY }
      useGame.setState({ district: null })
    }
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
      {guide && <div className="veil veil--guide"><Guide onDone={() => setGuide(false)} last="Got it" /></div>}
      {!welcome && <Labels district={district} onPick={pick} />}
      <div className="corner"><SoundButton /></div>
      {welcome && <h1 className="welcome"><span>Welcome to</span> Marivo World</h1>}
      <div className="world__bottom">
        <section className="place" aria-live="polite" key={district ?? -1}>
          <div>
            <h2>{chosen?.name ?? 'Marivo World'}</h2>
            <p>{chosen?.line ?? 'Spin the planet. Tap the sea, the land or the sky.'}</p>
          </div>
          {!chosen || chosen.live ? (
            <>
              <button type="button" className="btn btn--lg" onClick={start}>Play Board Game</button>
              <button type="button" className="btn btn--quiet" onClick={() => { play('tap'); setGuide(true) }}>How to play</button>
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

/** A name tag over each place, following it as the planet turns. Hidden when the place is round the back. */
function Labels({ district, onPick }: { district: number | null; onPick: (i: number) => void }) {
  const tags = useRef<(HTMLButtonElement | null)[]>([])
  const chosen = useRef(district)
  chosen.current = district
  useEffect(() => {
    let id = 0
    const tick = () => {
      // Open place first, then the chosen one, then the rest. A tag that would cover one already placed is lifted, or left out.
      const order = DISTRICTS.map((_, i) => i).sort((a, b) => Number(!!DISTRICTS[b]!.live) - Number(!!DISTRICTS[a]!.live) || Number(b === chosen.current) - Number(a === chosen.current))
      const placed: { l: number; r: number; t: number; b: number }[] = []
      for (const i of order) {
        const tag = tags.current[i]
        const at = planet.spots.get(DISTRICTS[i]!.id)
        if (!tag) continue
        let shown = false
        if (at) {
          const w = (tag.firstElementChild as HTMLElement).offsetWidth
          for (let lift = 0; lift <= 2 && !shown; lift++) {
            const box = { l: at.x - w / 2 - 3, r: at.x + w / 2 + 3, b: at.y - 22 - lift * 26, t: at.y - 50 - lift * 26 }
            if (placed.some((p) => box.l < p.r && box.r > p.l && box.t < p.b && box.b > p.t)) continue
            placed.push(box)
            tag.style.transform = `translate(${Math.round(at.x)}px, ${Math.round(at.y - lift * 26)}px)`
            tag.style.setProperty('--stem', `${lift * 26}px`)
            shown = true
          }
        }
        tag.classList.toggle('tag--hidden', !shown)
      }
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [])
  return (
    <div className="tags" aria-hidden="true">
      {DISTRICTS.map((d, i) => (
        <button key={d.id} type="button" tabIndex={-1} ref={(b) => void (tags.current[i] = b)} className={`tag${d.live ? ' tag--live' : ''}${district === i ? ' tag--on' : ''}`} onClick={() => onPick(i)}>
          <span>{d.live ? 'Play here: ' : <Lock />}{d.name}</span>
        </button>
      ))}
    </div>
  )
}

const Lock = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-label="Locked" role="img">
    <path d="M7 10V8a5 5 0 0 1 10 0v2" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <rect x="4" y="10" width="16" height="11" rx="3" fill="currentColor" />
  </svg>
)
