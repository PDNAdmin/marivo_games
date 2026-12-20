import { useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { use, useRef } from 'react'
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Group } from 'three'
import woodNormalUrl from '../assets/wood-normal.webp'
import woodUrl from '../assets/wood.webp'
import logoUrl from '../../../../img/marivo-logo-white.svg'
import { useGame } from '../store/game'
import { BOARD_SIZE } from './layout'
import { OPENING, during, opening, smooth } from './opening'

const LID = BOARD_SIZE + 0.7
const DEEP = 1.5
const TABLE = 11.6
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
