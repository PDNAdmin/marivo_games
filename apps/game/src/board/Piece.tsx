import { useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Suspense, useMemo, useRef, type RefObject } from 'react'
import { CanvasTexture, Color, MathUtils, PlaneGeometry, SRGBColorSpace, Vector3, type Group } from 'three'
import figurinesUrl from '../assets/figurines3d.webp'
import { Instead } from '../app/ErrorBoundary'
import { PIECES } from '../ui/names'
import { useFigurine } from './figurines'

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

/** A picture of the figurine that faces the camera, until the model has loaded. */
function Picture({ index }: { index: number }) {
  const turn = useRef<Group>(null)
  const map = useTexture(figurinesUrl, (t) => {
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
  })
  useFrame(({ camera }) => {
    const g = turn.current!
    g.getWorldPosition(here)
    g.rotation.y = Math.atan2(camera.position.x - here.x, camera.position.z - here.z)
  })
  return (
    <group ref={turn}>
      <mesh geometry={shapes[index] ?? shapes[0]} renderOrder={3}>
        <meshBasicMaterial map={map} color={BRIGHT} transparent alphaTest={0.3} />
      </mesh>
    </group>
  )
}

/** Three quarters to the camera at rest, so the face shows. It looks where it is going while it moves. */
function Model({ index, heading }: { index: number; heading?: RefObject<number | null> }) {
  const turn = useRef<Group>(null)
  const started = useRef(false)
  const model = useFigurine(index)
  useFrame(({ camera }, delta) => {
    const g = turn.current!
    g.getWorldPosition(here)
    const want = heading?.current ?? Math.atan2(camera.position.x - here.x, camera.position.z - here.z) - 0.42
    const off = MathUtils.euclideanModulo(want - g.rotation.y + Math.PI, Math.PI * 2) - Math.PI
    g.rotation.y += started.current ? off * (1 - Math.exp(-7 * Math.min(delta, 0.1))) : off
    started.current = true
  })
  return <primitive ref={turn} object={model} />
}

/** One of the figurines. Anything that moves the piece (hops, bows) happens on the group around it. */
export function Piece({ index, heading }: { index: number; heading?: RefObject<number | null> }) {
  const under = useMemo(() => (shadow ??= blob()), [])
  const piece = PIECES[index] ?? PIECES[0]!

  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position-y={0.012} renderOrder={1}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={under} transparent depthWrite={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.016} renderOrder={2}>
        <ringGeometry args={[0.36, 0.45, 48]} />
        <meshBasicMaterial color={piece.color} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      {/* A late file must hide only this piece, never the board around it. */}
      <Suspense fallback={null}>
      <Instead of={<Picture index={index} />}>
        <Suspense fallback={<Picture index={index} />}><Model index={index} heading={heading} /></Suspense>
      </Instead>
      </Suspense>
    </>
  )
}
