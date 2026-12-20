import { useFrame } from '@react-three/fiber'
import { use, useMemo, useRef } from 'react'
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Group } from 'three'
import logoUrl from '../../../../img/marivo-logo-white.svg'
import { useGame } from '../store/game'
import { BOARD_SIZE } from './layout'
import { OPENING, during, opening, smooth } from './opening'

const LID = BOARD_SIZE + 0.7
const DEEP = 1.5
const SIDES = ['#EA5297', '#00B6ED', '#75B94E', '#F28A3D']

function wood(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const c = canvas.getContext('2d')!
  const shades = ['#80492E', '#8A5133', '#7A442A', '#915838']
  shades.forEach((shade, plank) => {
    c.fillStyle = shade
    c.fillRect(0, plank * 128, 512, 128)
    c.strokeStyle = 'rgb(70 32 14 / .16)'
    c.lineWidth = 3
    for (let line = 0; line < 5; line++) {
      const y = plank * 128 + 18 + line * 23
      c.beginPath()
      c.moveTo(0, y)
      // Starts and ends level, so the picture repeats without a seam.
      c.bezierCurveTo(170, y + ((line * 37 + plank * 11) % 22) - 11, 340, y - ((line * 29 + plank * 17) % 22) + 11, 512, y)
      c.stroke()
    }
    c.fillStyle = 'rgb(50 20 10 / .5)'
    c.fillRect(0, plank * 128, 512, 4)
    c.fillRect((plank * 190 + 60) % 512, plank * 128, 4, 128)
  })
  const t = new CanvasTexture(canvas)
  t.colorSpace = SRGBColorSpace
  t.wrapS = t.wrapT = RepeatWrapping
  t.repeat.set(9, 9)
  t.anisotropy = 4
  return t
}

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
  const top = useMemo(wood, [])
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
      <mesh rotation-x={-Math.PI / 2} position-y={-0.22} receiveShadow>
        <circleGeometry args={[44, 48]} />
        <meshStandardMaterial map={top} roughness={0.75} />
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
