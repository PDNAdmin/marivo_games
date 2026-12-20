import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  AdditiveBlending, BackSide, Raycaster, Vector2, BufferAttribute, BufferGeometry, CanvasTexture, Color, Matrix4, Quaternion, SRGBColorSpace, ShaderMaterial, Vector3,
  type Group, type Mesh, type MeshBasicMaterial,
} from 'three'
import balloonUrl from '../assets/models/balloon.glb'
import marketUrl from '../assets/models/fabric_market.glb'
import fountainUrl from '../assets/models/fountain.glb'
import gardenUrl from '../assets/models/hedge_garden.glb'
import stageUrl from '../assets/models/party_stage.glb'
import planetUrl from '../assets/models/planet_marivo.glb'
import trailUrl from '../assets/models/quest_trail.glb'
import stadiumUrl from '../assets/models/stadium.glb'
import { Kit, clay } from '../board/kit'
import { Parts } from '../board/Parts'
import { join, useToy } from '../board/toy'
import { useGame } from '../store/game'
import { DISTRICTS, planet } from './globe'
import { Birds, GlobeWonders, wonders } from './Wonders'
import { play } from '../audio/sound'

const R = 10
const LANDMARK = 2.6
/** Landmarks lean north, so from space you look at them and not down on their roofs. */
const LEAN = new Matrix4().makeTranslation(0, 0.42, 0).multiply(new Matrix4().makeRotationX(-0.72))

const haze = new ShaderMaterial({
  side: BackSide, transparent: true, depthWrite: false, blending: AdditiveBlending,
  uniforms: { tint: { value: new Color('#5fb4ff') } },
  vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 p = modelViewMatrix * vec4(position,1.); n = normalize(normalMatrix*normal); v = normalize(p.xyz); gl_Position = projectionMatrix*p; }',
  fragmentShader: 'uniform vec3 tint; varying vec3 n; varying vec3 v; void main(){ float a = pow(clamp(dot(n, v), 0., 1.) * 1.55, 3.2); gl_FragColor = vec4(tint, a * .75); }',
})

function stars(): BufferGeometry {
  const at = new Float32Array(700 * 3)
  const p = new Vector3()
  for (let i = 0; i < 700; i++) p.randomDirection().multiplyScalar(70 + Math.random() * 30).toArray(at, i * 3)
  return new BufferGeometry().setAttribute('position', new BufferAttribute(at, 3))
}
function boat(): BufferGeometry {
  const k = new Kit()
  k.box(0.26, 0.12, 0.6, '#C4512D', { at: [0, 0.08, 0] }).box(0.2, 0.05, 0.5, '#FFF8EC', { at: [0, 0.16, 0] }).cylinder(0.015, 0.015, 0.6, '#A8683A', { at: [0, 0.44, 0] }, 6)
  k.cone(0.24, 0.5, '#FFF8EC', { at: [0, 0.48, -0.06], scale: [0.16, 1, 1] }, 4)
  return k.build()
}
function padlock(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const c = canvas.getContext('2d')!
  c.fillStyle = 'rgb(29 16 51 / .88)'
  c.beginPath(); c.arc(64, 64, 58, 0, 7); c.fill()
  c.strokeStyle = '#FFCE3A'; c.lineWidth = 11
  c.beginPath(); c.arc(64, 54, 18, Math.PI, 0); c.lineTo(82, 66); c.moveTo(46, 54); c.lineTo(46, 66); c.stroke()
  c.fillStyle = '#FFCE3A'
  c.beginPath(); c.roundRect(34, 60, 60, 40, 9); c.fill()
  const t = new CanvasTexture(canvas)
  t.colorSpace = SRGBColorSpace
  return t
}

/** Where something stands on the globe: direction in degrees, and height. */
function spot(lon: number, lat: number, r: number): { position: Vector3; quaternion: Quaternion } {
  const a = (lon * Math.PI) / 180
  const b = (lat * Math.PI) / 180
  const up = new Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b))
  return { position: up.clone().multiplyScalar(r), quaternion: new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), up) }
}
const BOATS = [spot(-34, -8, R + 0.02), spot(46, -18, R + 0.02), spot(-60, 22, R + 0.02), spot(150, -30, R + 0.02)]
const p = new Vector3()
const ray = new Raycaster()
const local = new Matrix4()
const ndc = new Vector2()

export function Planet() {
  const scene = useToy(planetUrl)
  const models = {
    fountain: useToy(fountainUrl), hedge_garden: useToy(gardenUrl), party_stage: useToy(stageUrl),
    fabric_market: useToy(marketUrl), stadium: useToy(stadiumUrl), quest_trail: useToy(trailUrl),
  }
  const balloonScene = useToy(balloonUrl)
  const built = useMemo(() => {
    scene.updateMatrixWorld(true)
    const anchors = DISTRICTS.map((d) => {
      const node = scene.getObjectByName(`anchor_${d.id}`)!
      const position = node.getWorldPosition(new Vector3())
      planet.anchors.set(d.id, position)
      return { d, position, quaternion: node.getWorldQuaternion(new Quaternion()) }
    })
    const size = new Vector3(LANDMARK, LANDMARK, LANDMARK)
    const stand = (a: (typeof anchors)[number]) => new Matrix4().compose(a.position, a.quaternion, size.clone().setScalar(1)).multiply(LEAN)
    const home = anchors.find((a) => a.d.live)!
    const still = new Matrix4().compose(home.position, home.quaternion, size.clone().setScalar(1)).invert()
    const clouds = (n: string) => n.startsWith('clouds')
    return {
      anchors,
      land: join([{ scene, only: (n) => /^(land|ocean|ice|trees)/.test(n) }, { scene, only: (n) => n.startsWith('town_'), at: stand(home).multiply(still) }]),
      clouds: join([{ scene, only: clouds }]),
      // Quiet colours: these places are not open yet.
      locked: join(anchors.filter((a) => a.d.model).map((a) => ({
        scene: models[a.d.model as keyof typeof models], fade: 0.42, at: stand(a).scale(size),
      }))),
      balloon: join([{ scene: balloonScene }]),
      stars: stars(), boat: boat(), lock: padlock(),
      // What a tap can hit, in the globe's own space
      surface: (() => { const out: Mesh[] = []; scene.traverse((o) => { if ((o as Mesh).isMesh && /^(ocean|land)$/.test(o.name)) out.push(o as Mesh) }); return out })(),
    }
  }, [scene])

  const hop = useRef({ balloon: 0, boats: [0, 0, 0, 0] })
  const globe = useRef<Group>(null)
  const sky = useRef<Group>(null)
  const balloon = useRef<Group>(null)
  const boats = useRef<(Mesh | null)[]>([])
  const pulse = useRef<Mesh>(null)

  useFrame(({ clock, camera, size }, raw) => {
    const { screen, district } = useGame.getState()
    const g = globe.current!
    const delta = Math.min(raw, 0.05)
    const t = clock.elapsedTime
    if (screen === 'world') {
      const idle = performance.now() - planet.touched > 6000
      if (planet.goal) {
        const k = 1 - Math.exp(-4 * delta)
        planet.yaw += (planet.goal.yaw - planet.yaw) * k
        planet.pitch += (planet.goal.pitch - planet.pitch) * k
      } else if (!planet.held) {
        planet.yaw += planet.spinX * delta
        planet.pitch += planet.spinY * delta
        const slow = Math.exp(-2.4 * delta)
        planet.spinX *= slow
        planet.spinY *= slow
        // A slow sway that keeps Africa in view
        if (idle && district === null) planet.yaw += (Math.sin(t * 0.22) * 0.5 - planet.yaw) * delta * 0.25
      }
      planet.pitch = Math.max(-0.9, Math.min(0.9, planet.pitch))
    }
    g.rotation.set(planet.pitch, planet.yaw, 0)
    sky.current!.rotation.set(planet.pitch, planet.yaw + t * 0.012, 0)

    const s = 1 + 0.12 * Math.sin(t * 3)
    pulse.current!.scale.setScalar(s)
    ;(pulse.current!.material as MeshBasicMaterial).opacity = 0.75 - 0.35 * Math.sin(t * 3)
    balloon.current!.position.set(Math.sin(t * 0.06 + 0.9) * 12.4, 6.6 + Math.sin(t * 0.5) * 0.3, Math.cos(t * 0.06 + 0.9) * 12.4)
    boats.current.forEach((b, i) => {
      const spin = Math.max(0, hop.current.boats[i]! - t)
      b!.rotation.z = Math.sin(t * 1.2 + i * 2) * 0.12
      b!.rotation.y = spin * 5
    })
    const lift = Math.max(0, hop.current.balloon - t)
    balloon.current!.position.y += Math.sin(lift * 3) * lift * 1.2
    balloon.current!.rotation.y = lift * 4

    // A tap that was not on a place: what did it touch?
    if (planet.tap && screen === 'world') {
      ndc.set((planet.tap.x / size.width) * 2 - 1, -(planet.tap.y / size.height) * 2 + 1)
      planet.tap = null
      ray.setFromCamera(ndc, camera)
      const props = ray.intersectObjects([balloon.current!, ...boats.current.filter((b): b is Mesh => !!b)], true)[0]
      if (props) {
        const i = boats.current.findIndex((b) => b && (props.object === b || b.children.includes(props.object)))
        if (i >= 0) { hop.current.boats[i] = t + 1.2; planet.hit = 'boat' } else { hop.current.balloon = t + 1.6; planet.hit = 'balloon' }
        play('whoosh')
      } else {
        g.updateMatrixWorld()
        local.copy(g.matrixWorld).invert()
        ray.ray.applyMatrix4(local)
        const hit = ray.intersectObjects(built.surface, false)[0]
        if (!hit) {
          // Sky: a flock crosses where you tapped
          ray.setFromCamera(ndc, camera)
          wonders.birds.push({ at: ray.ray.at(camera.position.length() * 0.55, new Vector3()), t: 0 })
          planet.hit = 'sky'
          play('whoosh')
        } else {
          const n = hit.point.clone().normalize()
          const side = new Vector3(0, 1, 0).cross(n).normalize()
          if (side.lengthSq() < 0.1) side.set(1, 0, 0)
          if (hit.object.name === 'ocean') { wonders.fish.splice(0, wonders.fish.length - 1, { at: n.clone().multiplyScalar(R), up: n, side, t: 0 }); planet.hit = 'sea'; play('hop') }
          else { wonders.flowers.splice(0, wonders.flowers.length - 1, { at: hit.point.clone(), up: n, t: 0 }); planet.hit = 'land'; play('tap') }
        }
      }
    }

    if (screen === 'world') {
      g.updateMatrixWorld()
      for (const { d, position } of built.anchors) {
        p.copy(position).applyMatrix4(g.matrixWorld)
        const facing = p.dot(camera.position) / (p.length() * camera.position.length())
        p.project(camera)
        planet.spots.set(d.id, facing > 0.3 ? { x: ((p.x + 1) / 2) * size.width, y: ((1 - p.y) / 2) * size.height } : null)
      }
    }
  })

  const town = built.anchors.find((a) => a.d.live)!
  return (
    <group>
      <points geometry={built.stars}><pointsMaterial color="#dfe6ff" size={2.6} sizeAttenuation={false} toneMapped={false} transparent opacity={0.9} depthWrite={false} /></points>
      <mesh material={haze}><sphereGeometry args={[11.9, 48, 32]} /></mesh>
      <group ref={globe}>
        <Parts parts={built.land} shadows={false} />
        <Parts parts={built.locked} shadows={false} />
        <group position={town.position} quaternion={town.quaternion}>
          <mesh ref={pulse} rotation-x={-Math.PI / 2} position-y={0.3}>
            <ringGeometry args={[1.62, 1.86, 48]} />
            <meshBasicMaterial color="#FFD35C" transparent depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
        {built.anchors.filter((a) => a.d.model).map((a) => (
          <sprite key={a.d.id} position={new Vector3(0, 1.5, -1.75).applyQuaternion(a.quaternion).add(a.position)} scale={0.8}>
            <spriteMaterial map={built.lock} transparent depthWrite={false} />
          </sprite>
        ))}
        <GlobeWonders />
        {BOATS.map((b, i) => <mesh key={i} ref={(m) => void (boats.current[i] = m)} geometry={built.boat} material={clay} position={b.position} scale={1.5} quaternion={b.quaternion} />)}
      </group>
      <group ref={sky}><Parts parts={built.clouds} shadows={false} /></group>
      <Birds />
      <group ref={balloon} scale={1.5}><Parts parts={built.balloon} shadows={false} /></group>
    </group>
  )
}
