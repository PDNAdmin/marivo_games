import { useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { CanvasTexture, Color, PlaneGeometry, SRGBColorSpace, Vector3, type Group } from 'three'
import figurinesUrl from '../assets/figurines.webp'
import { PIECES } from '../ui/names'

const HEIGHT = 1.75
const here = new Vector3()
/** The photos are already lit. This undoes the darkening of the film tone mapping. */
const BRIGHT = new Color(1.55, 1.5, 1.45)

const shapes = PIECES.map((_, i) => {
  const g = new PlaneGeometry(HEIGHT / 2, HEIGHT).translate(0, HEIGHT / 2, 0)
  const uv = g.getAttribute('uv')
  for (let n = 0; n < uv.count; n++) uv.setX(n, (i + uv.getX(n)) / PIECES.length)
  return g
})

function blob(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const c = canvas.getContext('2d')!
  const g = c.createRadialGradient(64, 64, 8, 64, 64, 64)
  g.addColorStop(0, 'rgb(20 8 30 / .85)')
  g.addColorStop(0.55, 'rgb(20 8 30 / .5)')
  g.addColorStop(1, 'rgb(20 8 30 / 0)')
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
  return new CanvasTexture(canvas)
}
let shadow: CanvasTexture | null = null

/**
 * One of the figurines: a picture that stands upright and turns to face the camera.
 * Anything that moves the piece (hops, bows) happens on the group around it.
 */
export function Piece({ index }: { index: number }) {
  const turn = useRef<Group>(null)
  const map = useTexture(figurinesUrl, (t) => {
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
  })
  const under = useMemo(() => (shadow ??= blob()), [])
  const piece = PIECES[index] ?? PIECES[0]!

  useFrame(({ camera }) => {
    const g = turn.current!
    g.getWorldPosition(here)
    g.rotation.y = Math.atan2(camera.position.x - here.x, camera.position.z - here.z)
  })

  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position-y={0.012} renderOrder={1}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={under} transparent depthWrite={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.016} renderOrder={2}>
        <ringGeometry args={[0.33, 0.41, 48]} />
        <meshBasicMaterial color={piece.color} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      {/* The picture is seen from slightly above, so its base sits a little in front. */}
      <group ref={turn}>
        <mesh geometry={shapes[index] ?? shapes[0]} position={[0, -0.07, 0.2]} castShadow renderOrder={3}>
          <meshBasicMaterial map={map} color={BRIGHT} transparent alphaTest={0.3} />
        </mesh>
      </group>
    </>
  )
}
