import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { MathUtils, PerspectiveCamera, Vector3 } from 'three'
import { useGame } from '../store/game'
import { tokenPositions } from './layout'
import { OPENING, during, opening, smooth } from './opening'

const { damp, euclideanModulo } = MathUtils

/**
 * Circles the board to stay behind whoever is playing. Working in angle, distance and height
 * keeps the camera outside the board when play jumps from one side to the other.
 */
export function CameraRig() {
  const rig = useRef({ angle: 0.5, radius: 20, height: 14, look: new Vector3() })

  useFrame(({ camera, size }, delta) => {
    const r = rig.current
    const { screen, view, wholeBoard } = useGame.getState()
    const tall = size.width < size.height
    const focus = view && !view.result ? tokenPositions.get(view.turn.playerId) : undefined

    let angle = r.angle + delta * 0.12
    let radius = tall ? 24 : 15.5
    let height = tall ? 21 : 12
    let lookX = 0
    let lookY = 0
    let lookZ = 0
    if (screen === 'play' && focus && !wholeBoard) {
      angle = Math.atan2(focus.x, focus.z)
      radius = Math.hypot(focus.x, focus.z) + (tall ? 5.4 : 5)
      height = tall ? 7.4 : 5
      lookX = focus.x * 0.5
      lookY = 0.5
      lookZ = focus.z * 0.5
    } else if (screen === 'play' && wholeBoard) {
      angle = 0
    } else if (screen === 'pick') {
      angle = 0
      radius = tall ? 8.4 : 7
      height = 4.6
      lookY = 1.5
    }

    const dt = Math.min(delta, 0.1)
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
    r.look.x = damp(r.look.x, lookX, 3, dt)
    r.look.y = damp(r.look.y, lookY, 3, dt)
    r.look.z = damp(r.look.z, lookZ, 3, dt)

    camera.position.set(Math.sin(r.angle) * r.radius, r.height, Math.cos(r.angle) * r.radius)
    camera.lookAt(r.look)
    // Slide the picture clear of the start menu, or up from behind the roll button.
    if (camera instanceof PerspectiveCamera) {
      const shift = screen === 'intro' ? [0, 0] : screen !== 'play' ? (tall ? [0, 0.22] : [-0.2, 0]) : [0, tall ? 0.15 : 0.14]
      camera.setViewOffset(size.width, size.height, shift[0]! * size.width, shift[1]! * size.height, size.width, size.height)
    }
  })
  return null
}
