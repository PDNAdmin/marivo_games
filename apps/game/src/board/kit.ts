import {
  BackSide, BoxGeometry, BufferAttribute, Color, ConeGeometry, CylinderGeometry, DataTexture, Euler, IcosahedronGeometry, Matrix4,
  MeshBasicMaterial, MeshToonMaterial, NearestFilter, OctahedronGeometry, Quaternion, RedFormat, SphereGeometry, TorusGeometry, Vector3,
  type BufferGeometry,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type V3 = readonly [number, number, number]
interface Place {
  at?: V3
  turn?: V3
  scale?: number | V3
}

function matrix({ at = [0, 0, 0], turn = [0, 0, 0], scale = 1 }: Place): Matrix4 {
  const s: V3 = typeof scale === 'number' ? [scale, scale, scale] : scale
  return new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...turn)), new Vector3(...s))
}

/**
 * Builds a toy model out of simple shapes and merges it into one geometry, so a whole zone
 * costs two draw calls: the coloured model and its outline.
 */
export class Kit {
  private readonly parts: BufferGeometry[] = []
  private world = new Matrix4()

  /** Everything added inside `build` is placed relative to `place`. */
  group(place: Place, build: () => void): this {
    const before = this.world
    this.world = before.clone().multiply(matrix(place))
    build()
    this.world = before
    return this
  }

  add(shape: BufferGeometry, color: string, place: Place = {}): this {
    shape.applyMatrix4(matrix(place)).applyMatrix4(this.world)
    const position = shape.getAttribute('position')
    const normal = shape.getAttribute('normal')
    const count = position.count
    if (!shape.index) shape.setIndex(Array.from({ length: count }, (_, i) => i))

    // Outlines need one shared direction per corner, or they split at hard edges.
    const sums = new Map<string, Vector3>()
    const keys: string[] = []
    for (let i = 0; i < count; i++) {
      const key = [position.getX(i), position.getY(i), position.getZ(i)].map((n) => Math.round(n * 1e4)).join()
      const sum = sums.get(key) ?? new Vector3()
      sums.set(key, sum.add(new Vector3(normal.getX(i), normal.getY(i), normal.getZ(i))))
      keys.push(key)
    }
    for (const sum of sums.values()) sum.normalize()
    const c = new Color(color)
    const colors = new Float32Array(count * 3)
    const outline = new Float32Array(count * 3)
    keys.forEach((key, i) => {
      c.toArray(colors, i * 3)
      sums.get(key)!.toArray(outline, i * 3)
    })
    shape.deleteAttribute('uv')
    shape.setAttribute('color', new BufferAttribute(colors, 3))
    shape.setAttribute('outline', new BufferAttribute(outline, 3))
    this.parts.push(shape)
    return this
  }

  box(w: number, h: number, d: number, color: string, place?: Place): this {
    return this.add(new BoxGeometry(w, h, d), color, place)
  }
  cylinder(top: number, bottom: number, h: number, color: string, place?: Place, sides = 20): this {
    return this.add(new CylinderGeometry(top, bottom, h, sides), color, place)
  }
  /** A slice of a round slab, centred on +z. */
  slice(r: number, h: number, color: string, from: number, size: number, y: number): this {
    return this.add(new CylinderGeometry(r, r, h, 24, 1, false, from, size), color, { at: [0, y, 0] })
  }
  cone(r: number, h: number, color: string, place?: Place, sides = 16): this {
    return this.add(new ConeGeometry(r, h, sides), color, place)
  }
  ball(r: number, color: string, place?: Place): this {
    return this.add(new SphereGeometry(r, 14, 10), color, place)
  }
  /** A faceted ball: flowers, leaves, food. */
  rock(r: number, color: string, place?: Place): this {
    return this.add(new IcosahedronGeometry(r, 1), color, place)
  }
  gem(r: number, color: string, place?: Place): this {
    return this.add(new OctahedronGeometry(r), color, place)
  }
  ring(r: number, tube: number, color: string, place?: Place, arc = Math.PI * 2): this {
    return this.add(new TorusGeometry(r, tube, 8, 28, arc), color, place)
  }
  /** A striped tent or umbrella top. */
  stripes(r: number, h: number, colors: readonly [string, string], at: V3): this {
    for (let i = 0; i < 8; i++) {
      this.add(new CylinderGeometry(0.01, r, h, 3, 1, false, (i * Math.PI) / 4, Math.PI / 4), colors[i % 2]!, { at })
    }
    return this
  }

  build(): BufferGeometry {
    return mergeGeometries(this.parts)
  }
}

const steps = new DataTexture(new Uint8Array([125, 195, 238, 255]), 4, 1, RedFormat)
steps.minFilter = steps.magFilter = NearestFilter
steps.needsUpdate = true

export const toon = new MeshToonMaterial({ vertexColors: true, gradientMap: steps })
/** Bulbs, which shine by themselves. */
export const glow = new MeshBasicMaterial({ vertexColors: true })

function outlineMaterial(width: number): MeshBasicMaterial {
  const m = new MeshBasicMaterial({ color: '#1d1033', side: BackSide })
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 outline;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed += outline * ${width.toFixed(4)};`)
  }
  m.customProgramCacheKey = () => `outline${width}`
  return m
}
export const thinLine = outlineMaterial(0.012)
export const boldLine = outlineMaterial(0.02)
