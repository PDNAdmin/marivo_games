import { useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { use, useMemo, useRef } from 'react'
import {
  CanvasTexture, Color, DoubleSide, InstancedMesh, MeshStandardMaterial, Object3D, RepeatWrapping, SRGBColorSpace, SphereGeometry, type Group,
} from 'three'
import woodNormalUrl from '../assets/wood-normal.webp'
import woodUrl from '../assets/wood.webp'
import logoUrl from '../../../../img/marivo-logo-white.svg'
import { useGame } from '../store/game'
import { BOARD_SIZE } from './layout'
import { OPENING, during, opening, smooth } from './opening'

const LID = BOARD_SIZE + 0.7
const DEEP = 1.5
const TABLE = 11.6
/** Space between the board and the edge of the cloth. */
const CLOTH = 11
const PETALS = 190

/** An adire cloth: indigo with drawn rings and a gold hem. */
function cloth(): CanvasTexture {
  const S = 2048
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = S
  const c = canvas.getContext('2d')!
  c.fillStyle = '#231352'
  c.fillRect(0, 0, S, S)
  c.translate(S / 2, S / 2)
  const k = S / 2 / CLOTH
  const ring = (r: number, width: number, color: string) => { c.strokeStyle = color; c.lineWidth = width * k; c.beginPath(); c.arc(0, 0, r * k, 0, 7); c.stroke() }
  const around = (r: number, n: number, draw: (i: number) => void) => {
    for (let i = 0; i < n; i++) { c.save(); c.rotate((i / n) * Math.PI * 2); c.translate(0, -r * k); draw(i); c.restore() }
  }
  const pale = 'rgb(168 146 232 / .5)'
  // Faint dotted squares under everything, as on resist-dyed cloth
  c.fillStyle = 'rgb(150 126 220 / .16)'
  for (let x = -S / 2; x < S / 2; x += 34) for (let y = -S / 2; y < S / 2; y += 34) { c.beginPath(); c.arc(x + ((y / 34) % 2) * 17, y, 4.5, 0, 7); c.fill() }
  for (const r of [7.1, 8.1, 9.35]) ring(r, 0.035, pale)
  around(7.6, 44, (i) => {
    c.strokeStyle = pale; c.lineWidth = 4
    for (const q of i % 2 ? [8, 17, 26, 35] : [10, 22]) { c.beginPath(); c.arc(0, 0, q, 0, 7); c.stroke() }
  })
  around(8.72, 60, (i) => {
    c.fillStyle = i % 2 ? 'rgb(168 146 232 / .42)' : 'rgb(222 176 86 / .5)'
    c.beginPath(); c.moveTo(0, -42); c.lineTo(22, 0); c.lineTo(0, 42); c.lineTo(-22, 0); c.fill()
    c.fillStyle = '#231352'; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill()
  })
  ring(9.75, 0.07, '#D9A441'); ring(10.45, 0.07, '#D9A441')
  around(10.1, 72, () => { c.fillStyle = '#D9A441'; c.beginPath(); c.moveTo(-34, 24); c.lineTo(34, 24); c.lineTo(0, -24); c.fill() })
  const t = new CanvasTexture(canvas)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** Petals left from the party, all over the cloth. */
function Petals() {
  const mesh = useMemo(() => {
    const g = new SphereGeometry(0.13, 7, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.28, 0.66)
    const m = new InstancedMesh(g, new MeshStandardMaterial({ roughness: 0.6, side: DoubleSide }), PETALS)
    const at = new Object3D()
    const colors = ['#F58BB4', '#FFD9E4', '#F7A08A', '#E85C9A', '#FFF1DC'].map((c) => new Color(c))
    for (let i = 0; i < PETALS; i++) {
      let x = 0, z = 0
      // Spread evenly, then drawn into loose drifts, and never on the board
      for (let n = i; Math.max(Math.abs(x), Math.abs(z)) < BOARD_SIZE / 2 + 0.3; n += PETALS) {
        const r = 6.9 + 3.9 * ((n * 0.618) % 1) ** 1.2
        const a = n * 2.39996 + Math.sin(n * 1.3) * 0.35
        x = Math.sin(a) * r; z = Math.cos(a) * r
      }
      at.position.set(x, CLOTH_Y + 0.02, z)
      at.rotation.set(Math.sin(i * 7) * 0.35, i * 1.9, Math.cos(i * 5) * 0.35)
      at.scale.setScalar(0.75 + ((i * 0.37) % 1) * 0.7)
      at.updateMatrix()
      m.setMatrixAt(i, at.matrix)
      m.setColorAt(i, colors[i % colors.length]!)
    }
    m.receiveShadow = true
    return m
  }, [])
  return <primitive object={mesh} />
}

/** The game's own box, standing by. */
function Box({ logo }: { logo: CanvasTexture }) {
  return (
    <group position={[8.7, CLOTH_Y, -2.4]} rotation-y={-1.28}>
      <mesh position-y={0.42} castShadow receiveShadow><boxGeometry args={[3.5, 0.84, 2.5]} /><meshStandardMaterial color="#4A3399" roughness={0.45} /></mesh>
      <mesh position-y={0.5}><boxGeometry args={[3.54, 0.07, 2.54]} /><meshStandardMaterial color="#D9A441" metalness={0.75} roughness={0.28} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.85}><planeGeometry args={[2.9, (2.9 * 404) / 1024]} /><meshStandardMaterial map={logo} transparent roughness={0.4} /></mesh>
      <mesh position={[0, 0.2, 1.262]}><planeGeometry args={[1.1, (1.1 * 404) / 1024]} /><meshStandardMaterial map={logo} transparent roughness={0.4} /></mesh>
    </group>
  )
}

const CLOTH_Y = -0.385
const SIDES = ['#EA5297', '#00B6ED', '#75B94E', '#F28A3D']

/** Drawn to a canvas first: some browsers refuse an SVG without a size as a texture. */
async function loadLogo(): Promise<CanvasTexture> {
  const image = new Image(1024, 404)
  image.src = logoUrl
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 404
  canvas.getContext('2d')!.drawImage(image, 0, 0, 1024, 404)
  const t = new CanvasTexture(canvas)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  return t
}
const lidLogo = loadLogo()

/** The table the game is played on, and the box lid that comes off in the opening. */
export function Table() {
  const [wood, grain] = useTexture([woodUrl, woodNormalUrl], (maps) => {
    for (const t of maps) {
      t.wrapS = t.wrapT = RepeatWrapping
      t.repeat.set(2.4, 2.4)
      t.anisotropy = 8
    }
    maps[0]!.colorSpace = SRGBColorSpace
  })
  const logo = use(lidLogo)
  const pattern = useMemo(cloth, [])
  const lid = useRef<Group>(null)

  useFrame((_, delta) => {
    // Runs only once this part of the scene has loaded. Slow frames do not skip ahead.
    if (opening.time < OPENING) opening.time = Math.min(OPENING, opening.time + Math.min(delta, 0.05))
    else if (useGame.getState().screen === 'intro') useGame.setState({ screen: 'home' })

    const up = smooth(during(1, 2.6))
    const away = smooth(during(2, 4))
    const g = lid.current!
    g.visible = during(0, 4) < 1
    g.position.set(0, up * 5 + away * 5, -away * 26)
    g.rotation.x = -up * 0.35 - away * 0.7
    // A little shake before it opens
    g.rotation.y = Math.sin(opening.time * 34) * 0.012 * during(0.4, 0.6) * (1 - during(0.9, 1.1))
  })

  return (
    <group>
      <mesh position-y={-0.9} receiveShadow>
        <cylinderGeometry args={[TABLE, TABLE - 0.3, 1, 96]} />
        <meshPhysicalMaterial map={wood} normalMap={grain} roughness={0.5} clearcoat={0.35} clearcoatRoughness={0.35} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={CLOTH_Y} receiveShadow>
        <circleGeometry args={[CLOTH, 96]} />
        <meshStandardMaterial map={pattern} roughness={0.82} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={CLOTH_Y}>
        <torusGeometry args={[CLOTH, 0.07, 8, 120]} />
        <meshStandardMaterial color="#D9A441" metalness={0.7} roughness={0.3} />
      </mesh>
      <Petals />
      <Box logo={logo} />
      <group ref={lid}>
        <mesh position-y={DEEP} castShadow>
          <boxGeometry args={[LID, 0.16, LID]} />
          <meshStandardMaterial color="#4A3399" roughness={0.6} />
        </mesh>
        {SIDES.map((color, i) => (
          <group key={color} rotation-y={(i * Math.PI) / 2}>
            <mesh position={[0, DEEP / 2 - 0.15, LID / 2 - 0.08]} castShadow>
              <boxGeometry args={[LID, DEEP, 0.16]} />
              <meshStandardMaterial color={color} roughness={0.6} />
            </mesh>
          </group>
        ))}
        <mesh rotation-x={-Math.PI / 2} position-y={DEEP + 0.09}>
          <planeGeometry args={[LID * 0.82, (LID * 0.82 * 404) / 1024]} />
          <meshBasicMaterial map={logo} transparent />
        </mesh>
      </group>
    </group>
  )
}
