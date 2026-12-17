import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { MathUtils, PerspectiveCamera, Vector3 } from 'three'
import { useGame } from '../store/game'
import { tokenPositions } from './layout'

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
    let lookZ = 0
    if (screen === 'play' && focus && !wholeBoard) {
      angle = Math.atan2(focus.x, focus.z)
      radius = Math.hypot(focus.x, focus.z) + (tall ? 5.4 : 5)
      height = tall ? 8.6 : 5.6
      lookX = focus.x * 0.62
      lookZ = focus.z * 0.62
    } else if (screen === 'play' && wholeBoard) {
      angle = 0
    }

    const dt = Math.min(delta, 0.1)
    // Shortest way round
    const turn = euclideanModulo(angle - r.angle + Math.PI, Math.PI * 2) - Math.PI
    r.angle = damp(r.angle, r.angle + turn, 3, dt)
    r.radius = damp(r.radius, radius, 2.5, dt)
    r.height = damp(r.height, height, 2.5, dt)
    r.look.x = damp(r.look.x, lookX, 3, dt)
    r.look.z = damp(r.look.z, lookZ, 3, dt)

    camera.position.set(Math.sin(r.angle) * r.radius, r.height, Math.cos(r.angle) * r.radius)
    camera.lookAt(r.look)
    // Slide the picture clear of the start menu, or up from behind the roll button.
    if (camera instanceof PerspectiveCamera) {
      const shift = screen === 'start' ? (tall ? [0, 0.2] : [-0.2, 0]) : [0, tall ? 0.1 : 0.14]
      camera.setViewOffset(size.width, size.height, shift[0]! * size.width, shift[1]! * size.height, size.width, size.height)
    }
  })
  return null
}
