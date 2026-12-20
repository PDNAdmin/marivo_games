import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { CanvasTexture, Euler, Quaternion, SRGBColorSpace, Vector3, type Group } from 'three'
import { useGame, type DiceThrow } from '../store/game'
import { DECKS, tokenPositions } from './layout'
import { fx } from './fx'

const SIZE = 0.66
const HALF = Math.PI / 2
const UP = new Vector3(0, 1, 0)

/** Turns the die so this number faces up. Faces are laid out in FACE_ORDER. */
const FACE_UP: Record<number, Quaternion> = {
  1: new Quaternion(),
  2: new Quaternion().setFromEuler(new Euler(0, 0, HALF)),
  3: new Quaternion().setFromEuler(new Euler(-HALF, 0, 0)),
  4: new Quaternion().setFromEuler(new Euler(HALF, 0, 0)),
  5: new Quaternion().setFromEuler(new Euler(0, 0, -HALF)),
  6: new Quaternion().setFromEuler(new Euler(Math.PI, 0, 0)),
}
/** Box sides: +x, -x, +y, -y, +z, -z. Opposite sides add up to 7. */
const FACE_ORDER = [2, 5, 1, 6, 3, 4]
const PIPS: Record<number, number[]> = { 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }

function face(n: number): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const c = canvas.getContext('2d')!
  c.fillStyle = '#F6F0DF'
  c.fillRect(0, 0, 128, 128)
  c.fillStyle = '#C81E2B'
  if (n === 1) {
    // The printed dice have a heart for 1.
    c.beginPath()
    c.moveTo(64, 98)
    c.bezierCurveTo(10, 62, 28, 22, 64, 48)
    c.bezierCurveTo(100, 22, 118, 62, 64, 98)
    c.fill()
  }
  for (const p of PIPS[n] ?? []) {
    c.beginPath()
    c.arc(30 + (p % 3) * 34, 30 + Math.floor(p / 3) * 34, 12, 0, Math.PI * 2)
    c.fill()
  }
  const t = new CanvasTexture(canvas)
  t.colorSpace = SRGBColorSpace
  return t
}

interface Throw {
  key: DiceThrow
  spin: { axis: Vector3; turns: number; end: Quaternion }[]
  centre: Vector3
}

/** In front of the player, between the spaces and the island, and never on top of a card deck. */
function landingSpot(from: Vector3): Vector3 {
  let angle = Math.atan2(from.x, from.z)
  for (const [x, z] of Object.values(DECKS)) {
    const away = Math.atan2(Math.sin(angle - Math.atan2(x, z)), Math.cos(angle - Math.atan2(x, z)))
    if (Math.abs(away) < 0.42) angle += (away < 0 ? -0.42 : 0.42) - away
  }
  const reach = 4.35 / Math.max(Math.abs(Math.sin(angle)), Math.abs(Math.cos(angle)))
  return new Vector3(Math.sin(angle) * reach, SIZE / 2, Math.cos(angle) * reach)
}

/** The tumble is scripted to finish on the numbers the engine rolled. */
export function Dice() {
  const faces = useMemo(() => FACE_ORDER.map(face), [])
  const shape = useMemo(() => new RoundedBoxGeometry(SIZE, SIZE, SIZE, 4, 0.09), [])
  const group = useRef<Group>(null)
  const current = useRef<Throw | null>(null)

  useFrame(() => {
    const { dice, view } = useGame.getState()
    const g = group.current!
    g.visible = !!dice
    if (!dice) return
    if (current.current?.key !== dice) {
      const from = tokenPositions.get(view?.turn.playerId ?? '') ?? new Vector3(0, 0, 4)
      current.current = {
        key: dice,
        centre: landingSpot(from),
        spin: [dice.a, dice.b].map((n) => ({
          axis: new Vector3(Math.random() - 0.5, (Math.random() - 0.5) * 0.4, Math.random() - 0.5).normalize(),
          turns: 2.5 + Math.random() * 1.5,
          end: new Quaternion().setFromAxisAngle(UP, (Math.random() - 0.5) * 1.2).multiply(FACE_UP[n]!),
        })),
      }
    }
    const { spin, centre } = current.current!
    fx.dice = { x: centre.x, z: centre.z }
    const t = Math.min(1, (performance.now() - dice.startedAt) / dice.ms)
    const left = (1 - t) ** 2
    // Line the pair up across the view, whichever side of the board we look from.
    const length = Math.hypot(centre.x, centre.z) || 1
    const ax = centre.z / length
    const az = -centre.x / length
    g.children.forEach((die, i) => {
      const s = spin[i]!
      const side = (i === 0 ? -0.6 : 0.6) * (1 + left)
      const out = left * 4
      die.position.set(
        centre.x + ax * side + (centre.x / length) * out,
        centre.y + Math.abs(Math.cos(t * Math.PI * 2.5)) * left * 3.2,
        centre.z + az * side + (centre.z / length) * out,
      )
      die.quaternion.setFromAxisAngle(s.axis, left * s.turns * Math.PI * 2).multiply(s.end)
    })
  })

  return (
    <group ref={group} visible={false}>
      {[0, 1].map((i) => (
        <mesh key={i} geometry={shape} castShadow>
          {faces.map((map, n) => (
            <meshPhysicalMaterial key={n} attach={`material-${n}`} map={map} roughness={0.25} clearcoat={1} clearcoatRoughness={0.1} />
          ))}
        </mesh>
      ))}
    </group>
  )
}
