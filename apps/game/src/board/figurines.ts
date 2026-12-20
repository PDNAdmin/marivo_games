import { useGLTF } from '@react-three/drei'
import { useMemo } from 'react'
import type { Group, Mesh, MeshStandardMaterial } from 'three'
import agbada from '../assets/figurines/groom_agbada.glb'
import gele from '../assets/figurines/bride_gele.glb'
import veil from '../assets/figurines/bride_veil.glb'
import suit from '../assets/figurines/groom_suit.glb'
import cobalt from '../assets/figurines/bride_cobalt.glb'
import teal from '../assets/figurines/bride_teal.glb'
import { DRACO } from './toy'

/** Light copies of the designer's 3D figurines (tools/figurines/make.mjs), in the order of PIECES. 1.75 tall, facing +z. */
const FILES = [agbada, gele, veil, suit, cobalt, teal]

export function useFigurine(index: number): Group {
  const { scene } = useGLTF(FILES[index] ?? FILES[0]!, DRACO)
  return useMemo(() => {
    const copy = scene.clone()
    copy.traverse((o) => {
      const mesh = o as Mesh
      if (!mesh.isMesh) return
      mesh.castShadow = true
      const material = mesh.material as MeshStandardMaterial
      if (!material.map) return
      material.map.anisotropy = 8
      // A little light of their own, so faces read against the bright board.
      material.emissiveMap = material.map
      material.emissive.set('#ffffff')
      material.emissiveIntensity = 0.2
    })
    return copy
  }, [scene])
}
/** Fetch the rest quietly, so the gallery opens at once. */
export const preloadFigurines = () => FILES.forEach((f) => useGLTF.preload(f, DRACO))
