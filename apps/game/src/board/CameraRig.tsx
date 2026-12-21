import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { MathUtils, PerspectiveCamera, Vector3 } from 'three'
import reel from '../data/reel.json'
import { inSpace, useGame } from '../store/game'
import { planet } from '../world/globe'
import { fx } from './fx'
import { look, resetLook } from './look'
import { tokenPositions } from './layout'
import { OPENING, during, opening, smooth } from './opening'

const { clamp, damp, euclideanModulo } = MathUtils
const SIDE: Record<string, number> = { introduction: 0, ceremony: 1, reception: 2, honeymoon: 3 }
/** Camera distance from the globe in space. */
let orbit = 90

/**
 * Circles the board to stay behind whoever is playing. Working in angle, distance and height
 * keeps the camera outside the board when play jumps from one side to the other.
 */
export function CameraRig() {
  useHandOnCamera()
  const rig = useRef({ angle: 0.5, radius: 20, height: 14, look: new Vector3(), pivot: 0, space: false, beat: -1, at: 0 })

  useFrame(({ camera, size, clock }, delta) => {
    const r = rig.current
    const { screen, view, camView, beat, district, moment } = useGame.getState()
    const wholeBoard = camView === 'board'
    const tall = size.width < size.height
    if (inSpace(screen)) {
      if (!r.space) { r.space = true; orbit = tall ? 95 : 70; planet.dive = 0; planet.diving = false }
      if (planet.diving) planet.dive = Math.min(1, planet.dive + delta / 1.1)
      const far = (district === null ? (tall ? 64 : 38) : tall ? 46 : 31) / planet.zoom
      orbit = planet.diving ? orbit + (12.5 - orbit) * planet.dive ** 2 * 0.2 : damp(orbit, far, 2.2, Math.min(delta, 0.1))
      camera.position.set(0, orbit * 0.05, orbit)
      camera.lookAt(0, 0, 0)
      if (camera instanceof PerspectiveCamera) camera.setViewOffset(size.width, size.height, 0, size.height * (tall ? 0.08 : 0.09) * (1 - planet.dive), size.width, size.height)
      return
    }
    const focus = view && !view.result ? tokenPositions.get(view.turn.playerId) : undefined

    let angle = r.angle + delta * 0.12
    let radius = tall ? 24 : 15.5
    let height = tall ? 21 : 12
    /** 1 = turn around the piece, 0 = turn around the middle of the board. */
    let pivot = 0
    let lookX = 0
    let lookY = 0
    let lookZ = 0
    if (screen === 'play' && focus && !wholeBoard) {
      // Low and close, behind the piece and a little before it, so the board runs ahead along the way it walks.
      const tile = view!.players.find((p) => p.id === view!.turn.playerId)!.tileIndex
      const side = (Math.floor(tile / 11) * Math.PI) / 2
      const around = Math.atan2(Math.sin(Math.atan2(focus.x, focus.z) - side), Math.cos(Math.atan2(focus.x, focus.z) - side))
      angle = side + around * 0.35 - 0.3
      radius = tall ? 9.4 : 7.6
      height = tall ? 5 : 3.9
      lookX = focus.x * 0.8
      lookY = 0.9
      lookZ = focus.z * 0.8
      pivot = 1
    } else if (screen === 'play' && wholeBoard) {
      angle = 0
    } else if (screen === 'play' && view?.result) {
      // Slowly in on the couple under the arch, swaying from side to side
      if (r.beat !== -2) { r.beat = -2; r.at = clock.elapsedTime }
      const t = clock.elapsedTime - r.at
      angle = Math.sin(t * 0.28) * 0.32
      radius = (tall ? 13 : 8.6) - Math.min(t, 9) * 0.14
      height = 3.1
      lookY = tall ? 2.3 : 2.2
    } else if (screen === 'begin' || screen === 'reel') {
      if (r.beat !== beat) { r.beat = beat; r.at = clock.elapsedTime }
      const t = clock.elapsedTime - r.at
      const shot = screen === 'begin' ? 'couple' : reel.beats[beat]?.shot ?? 'rise'
      if (shot === 'couple') {
        angle = 0.06 + Math.sin(t * 0.35) * 0.14
        radius = (tall ? 8.6 : 6.4) - Math.min(t, 6) * 0.12
        height = 3
        lookY = tall ? 2.35 : 2.75
      } else if (shot === 'rise') {
        angle = r.angle + delta * 0.3
        radius = 6
        height = 12 + t * 9
      } else {
        const side = SIDE[shot] ?? 0
        angle = (side * Math.PI) / 2 - 0.42 + t * 0.11
        radius = tall ? 10.6 : 8.4
        height = tall ? 4.6 : 3.5
        lookX = Math.sin((side * Math.PI) / 2) * 1.6
        lookZ = Math.cos((side * Math.PI) / 2) * 1.6
        lookY = 0.8
      }
    } else if (screen === 'pick' || screen === 'howto') {
      angle = 0
      radius = tall ? 8.4 : 7
      height = 4.6
      lookY = 1.5
    }

    const dt = Math.min(delta, 0.1)
    const rolling = !!fx.dice && performance.now() < fx.diceUntil
    if (screen === 'play' && view && !view.result) {
      if (camView === 'seat') {
        // Low on the player's own side of the table, looking across the whole board
        angle = 0
        radius = tall ? 17 : 12.5
        height = tall ? 8.5 : 5.6
        lookX = 0
        lookY = 0
        lookZ = tall ? 0.6 : 1.2
        pivot = 0
      }
      // The player's own turn, tilt and zoom on top of the chosen view. In Follow it eases back after a while.
      if (camView === 'follow' && performance.now() - look.touched > 4000) {
        look.yaw = damp(look.yaw, 0, 1.5, dt)
        look.tilt = damp(look.tilt, 1, 1.5, dt)
        look.zoom = damp(look.zoom, 1, 1.5, dt)
      }
      if (!rolling && !(moment && camView === 'follow')) {
        angle += look.yaw
        radius *= look.zoom
        height = Math.max(1.2, height * look.tilt * look.zoom)
      }
    }

    if (screen === 'play' && rolling && fx.dice) {
      // Down to the dice while they roll, so everyone sees what came up
      const d = Math.hypot(fx.dice.x, fx.dice.z) || 1
      angle = Math.atan2(fx.dice.x, fx.dice.z)
      radius = d + (tall ? 5.2 : 4.2)
      height = tall ? 5.4 : 4
      lookX = fx.dice.x
      lookY = 0.2
      lookZ = fx.dice.z
      pivot = 0
    }
    if (moment && !wholeBoard && pivot) {
      radius *= 0.74
      height *= 0.8
    }
    if (r.space || (screen === 'begin' && clock.elapsedTime < 1)) {
      // Straight to the new shot: clouds cover the cut.
      r.angle = angle; r.radius = radius * 1.5; r.height = height * 2.2; r.look.set(lookX, lookY, lookZ)
      r.space = false
    }
    if (opening.time < OPENING) {
      // Scripted: low in front of the closed box, down into the world as it unfolds, then back.
      const closeIn = smooth(during(1.4, 4))
      const back = smooth(during(5.6, OPENING))
      const far = tall ? 1.5 : 1
      r.angle = 0.35 + opening.time * 0.16
      r.radius = (17 - closeIn * 8.5) * far + back * (radius - 8.5 * far)
      r.height = 15 * far - closeIn * (15 * far - 4.4 * far) + back * (height - 4.4 * far)
      r.look.set(0, 0.6 * (1 - back), 0)
      radius = r.radius
      height = r.height
      angle = r.angle
      lookY = r.look.y
    }
    // Shortest way round
    const turn = euclideanModulo(angle - r.angle + Math.PI, Math.PI * 2) - Math.PI
    r.angle = damp(r.angle, r.angle + turn, 3, dt)
    r.radius = damp(r.radius, radius, 2.5, dt)
    r.height = damp(r.height, height, 2.5, dt)
    r.pivot = damp(r.pivot, pivot, 2.5, dt)
    r.look.x = damp(r.look.x, lookX, 3, dt)
    r.look.y = damp(r.look.y, lookY, 3, dt)
    r.look.z = damp(r.look.z, lookZ, 3, dt)

    camera.position.set(r.look.x * r.pivot + Math.sin(r.angle) * r.radius, r.height, r.look.z * r.pivot + Math.cos(r.angle) * r.radius)
    camera.lookAt(r.look)
    if (fx.shake > 0.002) {
      camera.position.x += (Math.random() - 0.5) * fx.shake
      camera.position.y += (Math.random() - 0.5) * fx.shake
      fx.shake *= Math.exp(-7 * dt)
    }
    // Slide the picture clear of the start menu, or up from behind the roll button.
    if (camera instanceof PerspectiveCamera) {
      const shift = screen === 'intro' || screen === 'begin' || screen === 'reel' || screen === 'howto' ? [0, tall ? 0.06 : 0.05] : screen === 'play' && view?.result ? (tall ? [0, 0.2] : [0.19, 0.02]) : screen !== 'play' ? (tall ? [0, 0.22] : [-0.2, 0]) : wholeBoard ? [0, 0.1] : [0, tall ? 0.03 : 0.1]
      camera.setViewOffset(size.width, size.height, shift[0]! * size.width, shift[1]! * size.height, size.width, size.height)
    }
  })
  return null
}

/** Drag on the board to turn and tilt the camera, pinch or scroll to zoom, double-tap for Follow again. */
function useHandOnCamera() {
  const el = useThree((s) => s.gl.domElement)
  useEffect(() => {
    const live = () => {
      const s = useGame.getState()
      return s.screen === 'play' && !!s.view && !s.view.result
    }
    const pts = new Map<number, { x: number; y: number }>()
    let moved = false
    const spread = () => {
      const [a, b] = [...pts.values()]
      return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
    }
    const down = (e: PointerEvent) => {
      if (!live()) return
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (pts.size === 1) moved = false
    }
    const move = (e: PointerEvent) => {
      const p = pts.get(e.pointerId)
      if (!p || !live()) return
      if (pts.size >= 2) {
        const before = spread()
        p.x = e.clientX
        p.y = e.clientY
        const after = spread()
        if (before > 0 && after > 0) look.zoom = clamp(look.zoom * (before / after), 0.55, 1.7)
        moved = true
        look.touched = performance.now()
        return
      }
      const dx = e.clientX - p.x
      const dy = e.clientY - p.y
      // A small wobble is still a tap.
      if (!moved && Math.hypot(dx, dy) < 6) return
      moved = true
      look.yaw -= (dx / el.clientWidth) * 3
      look.tilt = clamp(look.tilt + (dy / el.clientHeight) * 1.6, 0.45, 2)
      look.touched = performance.now()
      p.x = e.clientX
      p.y = e.clientY
    }
    const up = (e: PointerEvent) => { pts.delete(e.pointerId) }
    const wheel = (e: WheelEvent) => {
      if (!live()) return
      e.preventDefault()
      look.zoom = clamp(look.zoom * Math.exp(e.deltaY * 0.0012), 0.55, 1.7)
      look.touched = performance.now()
    }
    const twice = () => {
      if (!live()) return
      resetLook()
      useGame.setState({ camView: 'follow' })
    }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('dblclick', twice)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('dblclick', twice)
    }
  }, [el])
}
