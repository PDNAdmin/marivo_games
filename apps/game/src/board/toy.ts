import { useGLTF } from '@react-three/drei'
import { useMemo } from 'react'
import {
  BufferAttribute, BufferGeometry, Matrix4, MeshStandardMaterial, Vector3, type Material, type Mesh, type Object3D,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/** The decoder is served with the game, not from another site. */
export const DRACO = `${import.meta.env.BASE_URL}draco/`
export const useToy = (url: string) => useGLTF(url, DRACO).scene

const painted = (options: ConstructorParameters<typeof MeshStandardMaterial>[0]) => new MeshStandardMaterial({ vertexColors: true, ...options })
const glowing = (emissive: string, emissiveIntensity = 0.9) => painted({ emissive, emissiveIntensity, roughness: 0.5 })

/** One shared material per surface, by the name it has in Blender. */
export const SURFACE: Record<string, Material> = {
  ceramic: painted({ roughness: 0.36 }),
  gold: painted({ roughness: 0.26, metalness: 0.62 }),
  matte: painted({ roughness: 0.8 }),
  woven: painted({ roughness: 0.75 }),
  cloud: painted({ roughness: 1, emissive: '#b9c4e6', emissiveIntensity: 0.35 }),
  tile: painted({ roughness: 0.6 }),
  emissive: glowing('#ffb24d'),
}
const surface = (name: string): Material => SURFACE[name] ?? (name.startsWith('emissive') ? SURFACE.emissive! : SURFACE.ceramic!)

const grey = (r: number, g: number, b: number) => r * 0.3 + g * 0.59 + b * 0.11

/** A copy with plain float attributes, moved into place. `fade` washes the colours out, for places that are not open yet. */
export function plain(source: BufferGeometry, matrix: Matrix4, fade = 0, keepUv = false): BufferGeometry {
  const g = new BufferGeometry()
  const from = source.getAttribute('position')
  const n = from.count
  const copy = (name: string, size: number) => {
    const a = source.getAttribute(name)
    const out = new Float32Array(n * size)
    for (let i = 0; i < n; i++) for (let k = 0; k < size; k++) out[i * size + k] = a ? a.getComponent(i, k) : 1
    g.setAttribute(name, new BufferAttribute(out, size))
    return out
  }
  copy('position', 3)
  copy('normal', 3)
  const c = copy('color', 3)
  if (fade) {
    for (let i = 0; i < n * 3; i += 3) {
      const v = grey(c[i]!, c[i + 1]!, c[i + 2]!) * 0.8
      c[i] = c[i]! * (1 - fade) + v * 0.92 * fade
      c[i + 1] = c[i + 1]! * (1 - fade) + v * 0.97 * fade
      c[i + 2] = c[i + 2]! * (1 - fade) + v * 1.15 * fade
    }
  }
  if (keepUv) copy('uv', 2)
  g.setIndex(source.index ? Array.from(source.index.array) : Array.from({ length: n }, (_, i) => i))
  return g.applyMatrix4(matrix)
}

export interface Part { geometry: BufferGeometry; material: Material }
export interface Placed { scene: Object3D; at?: Matrix4; fade?: number; only?: (node: string) => boolean }

const meshes = (root: Object3D): Mesh[] => {
  const out: Mesh[] = []
  root.updateMatrixWorld(true)
  root.traverse((o) => { if ((o as Mesh).isMesh) out.push(o as Mesh) })
  return out
}
/** A node with several materials arrives as a group of meshes, so look at the parent's name too. */
export const named = (o: Object3D, test: (name: string) => boolean): boolean => test(o.name) || (!!o.parent && test(o.parent.name))

/** Joins models into one mesh per surface, so a whole scene costs a few draw calls. */
export function join(models: Placed[]): Part[] {
  const bySurface = new Map<Material, BufferGeometry[]>()
  for (const { scene, at = new Matrix4(), fade = 0, only } of models) {
    for (const mesh of meshes(scene)) {
      if (only && !named(mesh, only)) continue
      const material = surface((mesh.material as Material).name)
      const list = bySurface.get(material) ?? []
      list.push(plain(mesh.geometry, at.clone().multiply(mesh.matrixWorld), fade))
      bySurface.set(material, list)
    }
  }
  return [...bySurface].map(([material, list]) => ({ geometry: mergeGeometries(list), material }))
}

/** Parts that turn or move around their own middle. */
export function moving(scene: Object3D, test: (name: string) => boolean): { at: Vector3; parts: Part[] } {
  const found = meshes(scene).filter((m) => named(m, test))
  const at = new Vector3()
  found[0]?.getWorldPosition(at)
  const back = new Matrix4().makeTranslation(-at.x, -at.y, -at.z)
  return { at, parts: join([{ scene, at: back, only: test }]) }
}

export const useParts = (build: () => Part[], on: unknown[]): Part[] => useMemo(build, on)
