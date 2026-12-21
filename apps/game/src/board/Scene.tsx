import { Environment, useTexture } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, lazy, useEffect, useRef } from 'react'
import { DefaultLoadingManager, EquirectangularReflectionMapping, SRGBColorSpace } from 'three'
import backdropUrl from '../assets/backdrop.webp'
import roomUrl from '../assets/room.hdr'
import { NEW_BOARD, WORLD } from '../app/flags'
import { inSpace, useGame } from '../store/game'
import { Board } from './Board'
import { CameraRig } from './CameraRig'
import { Dice } from './Dice'
import { Glow } from './Glow'
import { Labels } from './Labels'
import { Lights } from './Lights'
import { MomentProps } from './MomentProps'
import { Particles } from './Particles'
import { preloadFigurines, useFigurine } from './figurines'
import { Piece } from './Piece'
import { MAX_DPR, judge, useQuality } from './quality'
import { Table } from './Table'
import { Token } from './Token'
import { World } from './World'
import { RingBoard } from './RingBoard'
import { Town } from './Town'

const Effects = lazy(() => import('./Effects'))
const Planet = lazy(() => import('../world/Planet').then((m) => ({ default: m.Planet })))

/** The couple in the first beat of the show-reel. */
/** Who stands under the arch when each piece wins: groom on the left, bride on the right. */
const PARTNER = [[0, 1], [0, 1], [3, 2], [3, 5], [3, 4], [3, 5]]

/** The couple under the arch: on the title, and again when somebody wins. */
function Couple() {
  useFigurine(0)
  useFigurine(1)
  const showing = useGame((s) => s.screen === 'begin' || (s.screen === 'reel' && s.beat === 0))
  const winner = useGame((s) => (s.screen === 'play' && !s.busy && s.view?.result ? Number(s.view.players.find((p) => p.id === s.view!.result!.winnerId)?.avatarId ?? 0) : null))
  if (!showing && winner === null) return null
  const pair = winner === null ? [0, 1] : PARTNER[winner]!
  return pair.map((piece, i) => <group key={piece} position={[i ? 0.56 : -0.56, 0.98, 0]} scale={1.18}><Piece index={piece} /></group>)
}

function PlanetReady() {
  useEffect(() => {
    useGame.setState({ planet: true })
    preloadFigurines()
  }, [])
  return null
}

/** Files before the title can show: the board, the town, the couple, the guests, textures. Only used for the loading bar. */
const EXPECTED = 24
DefaultLoadingManager.onProgress = (_, done) => {
  if (!useGame.getState().ready) useGame.setState({ loaded: Math.max(useGame.getState().loaded, Math.min(0.96, done / EXPECTED)) })
}

/** Tells the opening screens that everything on the board is loaded. */
function Ready() {
  useEffect(() => {
    useGame.setState({ ready: true })
    if (!WORLD) preloadFigurines()
  }, [])
  return null
}

/** A soft golden room around the table. */
function Room() {
  const map = useTexture(backdropUrl, (t) => {
    t.colorSpace = SRGBColorSpace
    t.mapping = EquirectangularReflectionMapping
  })
  const scene = useThree((s) => s.scene)
  useEffect(() => void (scene.backgroundIntensity = 0.62), [scene])
  return <primitive attach="background" object={map} />
}

/** Loading and the opening always drop frames, so only the match itself is judged. */
function FrameJudge() {
  const frame = useRef(0)
  useFrame(({ gl }, delta) => {
    // Shadows are drawn every third frame. Nothing here moves fast enough to tell.
    gl.shadowMap.autoUpdate = false
    if (frame.current++ % 3 === 0) gl.shadowMap.needsUpdate = true
    if (useGame.getState().screen === 'play') judge(delta)
  })
  return null
}

export function Scene() {
  const players = useGame((s) => s.view?.players)
  const tier = useQuality((s) => s.tier)
  const space = useGame((s) => inSpace(s.screen))
  const ready = useGame((s) => s.ready)
  // The gallery covers the table and has its own small stage.
  const still = useGame((s) => s.screen === 'pick' && !s.clouds)
  return (
    <Canvas className={ready ? 'scene' : 'scene scene--waiting'} frameloop={still ? 'never' : 'always'} shadows="percentage" dpr={[1, MAX_DPR[tier]]} onCreated={({ gl }) => {
      gl.toneMappingExposure = 1.1
      // The phone took the graphics memory back: carry on with the flat version.
      gl.domElement.addEventListener('webglcontextlost', () => useGame.setState({ flat: true }))
    }} camera={{ fov: 42, position: [8, 14, 18], near: 0.5, far: 120 }}>
      <color attach="background" args={['#352665']} />
      <Lights />
      <FrameJudge />
      <CameraRig />
      <Suspense fallback={null}>
        <Environment files={roomUrl} environmentIntensity={0.5} environmentRotation={[0, 2.2, 0]} />
        {space ? <color attach="background" args={['#12143f']} /> : <Room />}
        <group visible={!space}>
        <Table />
        <Glow />
        {NEW_BOARD ? <RingBoard /> : <Board />}
        <Labels />
        {NEW_BOARD ? <Town /> : <World />}
        {players?.map((p, seat) => <Token key={p.id} player={p} seat={seat} />)}
        <Couple />
        <Suspense fallback={null}><MomentProps /></Suspense>
        <Particles />
        <Dice />
        </group>
        <Ready />
      </Suspense>
      {/* The planet waits, so that the title gets the whole connection */}
      {WORLD && ready && <Suspense fallback={null}><group visible={space}><Planet /><PlanetReady /></group></Suspense>}
      <Suspense fallback={null}>{tier >= 2 && <Effects />}</Suspense>
    </Canvas>
  )
}
